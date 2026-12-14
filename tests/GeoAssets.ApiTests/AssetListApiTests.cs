using System.Net;
using System.Net.Http.Json;
using System.Text.Json;
using GeoAssets.Application.Domain;

namespace GeoAssets.ApiTests;

// T-18 (Refs #33): F-07 asset list API - TC-48 (paging, order, archived), TC-49 (search), TC-50 (filters).
public sealed class AssetListApiTests : IAsyncLifetime
{
    private const string Pw = "Riyadh2026";
    private readonly ApiFactory _f = new();
    private ApiSession _admin = null!;
    private int _trees, _lights;

    public async Task InitializeAsync()
    {
        await TestData.AddUserAsync(_f, "admin", Pw, Role.Admin);
        _admin = await ApiSession.LoginAsync(_f, "admin", Pw);
        _trees = await Category("أشجار", "Trees");
        _lights = await Category("إنارة", "Lights");
    }

    public async Task DisposeAsync()
    {
        _admin.Dispose();
        await _f.DisposeAsync();
    }

    private async Task<int> Category(string ar, string en)
    {
        using var r = await _admin.PostAsync("/api/categories", new { nameAr = ar, nameEn = en });
        return (await r.Content.ReadFromJsonAsync<JsonElement>()).GetProperty("id").GetInt32();
    }

    private async Task<JsonElement> List(string query = "")
    {
        using var r = await _admin.GetAsync("/api/assets" + query);
        Assert.Equal(HttpStatusCode.OK, r.StatusCode);
        return await r.Content.ReadFromJsonAsync<JsonElement>();
    }

    private static string[] Names(JsonElement page) => [.. page.GetProperty("items").EnumerateArray().Select(i => i.GetProperty("name").GetString()!)];

    private static DateOnly Day(int d) => new DateOnly(2026, 11, 1).AddDays(d);

    [Fact] // TC-48: newest first, 20 per page, total and pages; archived not listed
    public async Task Pages_of_20_newest_first_without_archived()
    {
        for (var i = 0; i < 45; i++) await TestData.AddAssetAsync(_f, _trees, $"Asset {i:00}", Day(i % 30));
        await TestData.AddAssetAsync(_f, _trees, "Archived one", Day(29), archived: true);

        var p1 = await List();
        Assert.Equal(45, p1.GetProperty("total").GetInt32());
        Assert.Equal(3, p1.GetProperty("totalPages").GetInt32());
        Assert.Equal(20, p1.GetProperty("pageSize").GetInt32());
        Assert.Equal(1, p1.GetProperty("page").GetInt32());
        var items = p1.GetProperty("items").EnumerateArray().ToList();
        Assert.Equal(20, items.Count);
        var dates = items.Select(i => i.GetProperty("registrationDate").GetString()).ToList();
        Assert.Equal(dates.OrderByDescending(d => d, StringComparer.Ordinal), dates);   // newest registration date first
        Assert.Equal("2026-11-30", dates[0]);
        Assert.DoesNotContain("Archived one", Names(p1));

        var first = items[0];
        Assert.StartsWith("GA-", first.GetProperty("assetNumber").GetString(), StringComparison.Ordinal);
        Assert.Equal("Trees", first.GetProperty("category").GetProperty("nameEn").GetString());
        Assert.Equal("GOOD", first.GetProperty("status").GetString());

        var p3 = await List("?page=3");
        Assert.Equal(5, p3.GetProperty("items").GetArrayLength());
        var all = Names(p1).Concat(Names(await List("?page=2"))).Concat(Names(p3)).ToList();
        Assert.Equal(45, all.Distinct().Count());                                    // every asset once
    }

    [Fact] // TC-48: no assets -> empty list; a page outside the range or not a number -> page 1 / last page
    public async Task Empty_list_and_page_out_of_range()
    {
        var empty = await List();
        Assert.Equal(0, empty.GetProperty("total").GetInt32());
        Assert.Equal(0, empty.GetProperty("items").GetArrayLength());
        Assert.Equal(1, empty.GetProperty("page").GetInt32());

        for (var i = 0; i < 3; i++) await TestData.AddAssetAsync(_f, _trees, $"A{i}", Day(i));
        Assert.Equal(1, (await List("?page=9")).GetProperty("page").GetInt32());
        Assert.Equal(3, (await List("?page=9")).GetProperty("items").GetArrayLength());
        Assert.Equal(1, (await List("?page=abc")).GetProperty("page").GetInt32());
        Assert.Equal(1, (await List("?page=-2")).GetProperty("page").GetInt32());
    }

    [Fact] // TC-49: partial name any case, same names all found, exact number, Arabic variants (BR-23), archived not found
    public async Task Search_by_name_or_number()
    {
        await TestData.AddAssetAsync(_f, _lights, "Light Pole 12", Day(1));
        await TestData.AddAssetAsync(_f, _lights, "Bench", Day(2));
        await TestData.AddAssetAsync(_f, _trees, "نخلة", Day(3));
        await TestData.AddAssetAsync(_f, _trees, "نخلة", Day(4));
        await TestData.AddAssetAsync(_f, _lights, "إنارة الشارع", Day(5));
        await TestData.AddAssetAsync(_f, _lights, "Old pole", Day(6), archived: true);

        Assert.Equal(["Light Pole 12"], Names(await List("?q=pole")));
        Assert.Equal(["نخلة", "نخلة"], Names(await List("?q=" + Uri.EscapeDataString("نخلة"))));
        Assert.Equal(["Bench"], Names(await List("?q=GA-000002")));
        Assert.Equal(["Bench"], Names(await List("?q=ga-000002")));
        Assert.Equal(["إنارة الشارع"], Names(await List("?q=" + Uri.EscapeDataString("اناره"))));
        Assert.Empty(Names(await List("?q=xyz")));
        Assert.Empty(Names(await List("?q=" + Uri.EscapeDataString("%"))));          // LIKE wildcard is text
    }

    [Fact] // TC-50: category + status; inclusive Riyadh dates; combined with search
    public async Task Filters_combine_and_dates_are_inclusive()
    {
        await TestData.AddAssetAsync(_f, _trees, "Palm 1", new DateOnly(2026, 10, 31));
        await TestData.AddAssetAsync(_f, _trees, "Palm 2", new DateOnly(2026, 11, 1), AssetStatus.NeedsMaintenance);
        await TestData.AddAssetAsync(_f, _trees, "Palm 3", new DateOnly(2026, 11, 30), AssetStatus.NeedsMaintenance);
        await TestData.AddAssetAsync(_f, _trees, "Palm 4", new DateOnly(2026, 12, 1), AssetStatus.NeedsMaintenance);
        await TestData.AddAssetAsync(_f, _lights, "Pole 5", new DateOnly(2026, 11, 15), AssetStatus.NeedsMaintenance);

        Assert.Equal(["Palm 3", "Palm 2"], Names(await List("?from=2026-11-01&to=2026-11-30&categoryId=" + _trees)));
        Assert.Equal(["Palm 4", "Palm 3", "Palm 2"], Names(await List($"?categoryId={_trees}&status=NEEDS_MAINTENANCE")));
        Assert.Equal(["Pole 5"], Names(await List("?q=pole&from=2026-11-01&to=2026-11-30")));
        Assert.Equal(["Palm 4"], Names(await List("?from=2026-12-01")));
        Assert.Equal(["Palm 1"], Names(await List("?to=2026-10-31")));
    }

    [Theory] // TC-50: from > to -> MSG-15; not a real date -> MSG-39; unknown status / category -> MSG-01
    [InlineData("?from=2026-11-30&to=2026-11-01", "from", "MSG-15")]
    [InlineData("?from=2026-02-31", "from", "MSG-39")]
    [InlineData("?to=30/11/2026", "to", "MSG-39")]
    [InlineData("?status=BROKEN", "status", "MSG-01")]
    [InlineData("?categoryId=abc", "categoryId", "MSG-01")]
    public async Task Invalid_filters_are_refused(string query, string field, string code)
    {
        using var r = await _admin.GetAsync("/api/assets" + query);
        Assert.Equal(HttpStatusCode.BadRequest, r.StatusCode);
        var e = (await r.Content.ReadFromJsonAsync<JsonElement>()).GetProperty("error").GetProperty("fields")[0];
        Assert.Equal(field, e.GetProperty("field").GetString());
        Assert.Equal(code, e.GetProperty("code").GetString());
    }

    [Fact] // Viewer reads the list; anonymous 401
    public async Task Viewer_reads_anonymous_does_not()
    {
        await TestData.AddUserAsync(_f, "viewer", Pw, Role.Viewer);
        using var viewer = await ApiSession.LoginAsync(_f, "viewer", Pw);
        using var ok = await viewer.GetAsync("/api/assets");
        Assert.Equal(HttpStatusCode.OK, ok.StatusCode);
        using var anon = _f.CreateApiClient();
        using var r = await anon.GetAsync(new Uri("/api/assets", UriKind.Relative));
        Assert.Equal(HttpStatusCode.Unauthorized, r.StatusCode);
    }
}
