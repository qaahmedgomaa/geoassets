using System.Net;
using System.Net.Http.Json;
using System.Text.Json;
using GeoAssets.Application.Domain;

namespace GeoAssets.ApiTests;

// T-24 (Refs #30): F-09 dashboard API - TC-52 (REQ-DSH-01 ... 03, BR-04).
public sealed class DashboardApiTests
{
    private const string Pw = "Riyadh2026";

    private static async Task<(ApiFactory F, ApiSession Admin)> StartAsync()
    {
        var f = new ApiFactory();
        await TestData.AddUserAsync(f, "admin", Pw, Role.Admin);
        return (f, await ApiSession.LoginAsync(f, "admin", Pw));
    }

    private static async Task<int> Category(ApiSession s, string ar, string en)
    {
        using var r = await s.PostAsync("/api/categories", new { nameAr = ar, nameEn = en });
        return (await r.Content.ReadFromJsonAsync<JsonElement>()).GetProperty("id").GetInt32();
    }

    private static async Task<JsonElement> Dashboard(ApiSession s)
    {
        using var r = await s.GetAsync("/api/dashboard");
        Assert.Equal(HttpStatusCode.OK, r.StatusCode);
        return await r.Content.ReadFromJsonAsync<JsonElement>();
    }

    private static int Status(JsonElement d, string s) => d.GetProperty("byStatus").GetProperty(s).GetInt32();

    [Fact] // TC-52: empty database -> 0 everywhere, the three statuses present, no categories
    public async Task Empty_dashboard_shows_zero()
    {
        var (f, admin) = await StartAsync();
        await using var _ = f;
        using var __ = admin;
        var d = await Dashboard(admin);
        Assert.Equal(0, d.GetProperty("total").GetInt32());
        Assert.Equal(0, Status(d, "GOOD") + Status(d, "NEEDS_MAINTENANCE") + Status(d, "OUT_OF_SERVICE"));
        Assert.Equal(3, d.GetProperty("byStatus").EnumerateObject().Count());
        Assert.Equal(0, d.GetProperty("byCategory").GetArrayLength());
    }

    [Fact] // TC-52: 120 active + 5 archived -> 120; every category incl. 0; sums equal the total (BR-04)
    public async Task Counts_active_assets_only_and_lists_every_category()
    {
        var (f, admin) = await StartAsync();
        await using var _ = f;
        using var __ = admin;
        var trees = await Category(admin, "أشجار", "Trees");
        var lights = await Category(admin, "إنارة", "Lights");
        var signs = await Category(admin, "لوحات", "Signs"); // no assets
        await TestData.AddAssetsAsync(f, trees, AssetStatus.Good, 50);
        await TestData.AddAssetsAsync(f, trees, AssetStatus.NeedsMaintenance, 20);
        await TestData.AddAssetsAsync(f, lights, AssetStatus.Good, 30);
        await TestData.AddAssetsAsync(f, lights, AssetStatus.OutOfService, 20);
        await TestData.AddAssetsAsync(f, trees, AssetStatus.OutOfService, 3, archived: true);
        await TestData.AddAssetsAsync(f, signs, AssetStatus.Good, 2, archived: true);

        var d = await Dashboard(admin);
        Assert.Equal(120, d.GetProperty("total").GetInt32());
        Assert.Equal(80, Status(d, "GOOD"));
        Assert.Equal(20, Status(d, "NEEDS_MAINTENANCE"));
        Assert.Equal(20, Status(d, "OUT_OF_SERVICE"));

        var cats = d.GetProperty("byCategory").EnumerateArray()
            .ToDictionary(c => c.GetProperty("id").GetInt32(), c => c);
        Assert.Equal(3, cats.Count);
        Assert.Equal(70, cats[trees].GetProperty("count").GetInt32());
        Assert.Equal(50, cats[lights].GetProperty("count").GetInt32());
        Assert.Equal(0, cats[signs].GetProperty("count").GetInt32());
        Assert.Equal("لوحات", cats[signs].GetProperty("nameAr").GetString());
        Assert.Equal("Signs", cats[signs].GetProperty("nameEn").GetString());
        Assert.Equal(120, cats.Values.Sum(c => c.GetProperty("count").GetInt32()));
    }

    [Fact] // "Done when": the dashboard is right after add and after delete (no cache)
    public async Task Dashboard_follows_add_and_delete_at_once()
    {
        var (f, admin) = await StartAsync();
        await using var _ = f;
        using var __ = admin;
        var trees = await Category(admin, "أشجار", "Trees");
        using var created = await admin.PostAsync("/api/assets",
            new { name = "نخلة", categoryId = trees, status = "NEEDS_MAINTENANCE", latitude = 24.7136, longitude = 46.6753 });
        Assert.Equal(HttpStatusCode.Created, created.StatusCode);
        var id = (await created.Content.ReadFromJsonAsync<JsonElement>()).GetProperty("id").GetInt32();

        var d = await Dashboard(admin);
        Assert.Equal(1, d.GetProperty("total").GetInt32());
        Assert.Equal(1, Status(d, "NEEDS_MAINTENANCE"));

        using var deleted = await admin.DeleteAsync($"/api/assets/{id}");
        Assert.Equal(HttpStatusCode.NoContent, deleted.StatusCode);
        d = await Dashboard(admin);
        Assert.Equal(0, d.GetProperty("total").GetInt32());
        Assert.Equal(0, d.GetProperty("byCategory")[0].GetProperty("count").GetInt32());
    }

    [Fact] // same content for Admin and Viewer (SCR-02); anonymous -> 401
    public async Task Viewer_reads_the_dashboard_anonymous_does_not()
    {
        var (f, admin) = await StartAsync();
        await using var _ = f;
        using var __ = admin;
        await TestData.AddUserAsync(f, "viewer", Pw, Role.Viewer);
        using var viewer = await ApiSession.LoginAsync(f, "viewer", Pw);
        Assert.Equal(0, (await Dashboard(viewer)).GetProperty("total").GetInt32());

        using var anon = f.CreateApiClient();
        using var r = await anon.GetAsync(new Uri("/api/dashboard", UriKind.Relative));
        Assert.Equal(HttpStatusCode.Unauthorized, r.StatusCode);
    }
}
