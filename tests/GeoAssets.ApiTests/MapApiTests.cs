using System.IO.Compression;
using System.Net;
using System.Net.Http.Json;
using System.Text.Json;
using GeoAssets.Application.Domain;
using GeoAssets.Tests.Fixtures;

namespace GeoAssets.ApiTests;

// T-22 (Refs #37): F-08 map data - TC-51: for the same filters exactly the same assets as the list (all pages); compact
// fields incl. status; gzip; archived excluded (REQ-MAP-02, REQ-MAP-03, REQ-MAP-05, REQ-AST-08 AC4, NFR-06).
public sealed class MapApiTests : IAsyncLifetime
{
    private const string Pw = "Riyadh2026";
    private readonly ApiFactory _f = new();
    private ApiSession _admin = null!;
    private int _trees, _lights;

    public async Task InitializeAsync()
    {
        await TestData.AddUserAsync(_f, "admin", Pw, Role.Admin);
        await TestData.AddUserAsync(_f, "viewer", Pw, Role.Viewer);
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

    private static DateOnly Day(int d) => new DateOnly(2026, 11, 1).AddDays(d);

    private async Task<JsonElement> Map(string query = "", ApiSession? s = null)
    {
        using var r = await (s ?? _admin).GetAsync("/api/map/assets" + query);
        Assert.Equal(HttpStatusCode.OK, r.StatusCode);
        return await r.Content.ReadFromJsonAsync<JsonElement>();
    }

    /// <summary>All ids of the list for a query, page by page.</summary>
    private async Task<HashSet<int>> ListIds(string query)
    {
        var ids = new HashSet<int>();
        for (var page = 1; ; page++)
        {
            var sep = query.Length == 0 ? "?" : "&";
            using var r = await _admin.GetAsync($"/api/assets{query}{sep}page={page}");
            var body = await r.Content.ReadFromJsonAsync<JsonElement>();
            foreach (var i in body.GetProperty("items").EnumerateArray()) ids.Add(i.GetProperty("id").GetInt32());
            if (page >= body.GetProperty("totalPages").GetInt32()) return ids;
        }
    }

    private static HashSet<int> MapIds(JsonElement map) => [.. map.GetProperty("items").EnumerateArray().Select(i => i.GetProperty("id").GetInt32())];

    [Fact] // TC-51: same assets as the list (all pages) for every filter; archived never
    public async Task Same_assets_as_the_list_for_the_same_filters()
    {
        for (var i = 0; i < 30; i++)
            await TestData.AddAssetAsync(_f, i % 3 == 0 ? _lights : _trees, i % 2 == 0 ? $"نخلة {i}" : $"Lamp {i}", Day(i % 10),
                (AssetStatus)(i % 3));
        await TestData.AddAssetAsync(_f, _trees, "نخلة مؤرشفة", Day(1), archived: true);

        string[] queries =
        [
            "", "?q=" + Uri.EscapeDataString("نخله"), $"?categoryId={_trees}", "?status=NEEDS_MAINTENANCE",
            "?from=2026-11-03&to=2026-11-06", $"?categoryId={_lights}&status=GOOD", "?q=GA-00000",
        ];
        foreach (var query in queries)
        {
            var map = await Map(query);
            var expected = await ListIds(query);
            Assert.Equal(expected, MapIds(map));
            Assert.Equal(expected.Count, map.GetProperty("total").GetInt32());
        }
        Assert.Equal(30, (await Map()).GetProperty("total").GetInt32()); // the archived one is not there
    }

    [Fact] // TC-51: compact items: id, n (number), name, c (category id), s (status), lat, lng; img only with a photo
    public async Task Items_are_compact_with_status_and_location()
    {
        var id = await TestData.AddAssetAsync(_f, _lights, "Lamp 1", Day(0), AssetStatus.OutOfService);
        var item = (await Map()).GetProperty("items").EnumerateArray().Single();
        Assert.Equal(id, item.GetProperty("id").GetInt32());
        Assert.Matches("^GA-\\d{6}$", item.GetProperty("n").GetString());
        Assert.Equal("Lamp 1", item.GetProperty("name").GetString());
        Assert.Equal(_lights, item.GetProperty("c").GetInt32());
        Assert.Equal("OUT_OF_SERVICE", item.GetProperty("s").GetString());
        Assert.InRange(item.GetProperty("lat").GetDouble(), 16, 33);
        Assert.InRange(item.GetProperty("lng").GetDouble(), 34, 56);
        Assert.Equal(["id", "n", "name", "c", "s", "lat", "lng"], item.EnumerateObject().Select(p => p.Name).ToArray());
    }

    [Fact] // T-23 popup thumbnail (#27, D-84): img = the photo's version, the same as the details' imageVersion
    public async Task Img_is_the_image_version_of_the_details()
    {
        using var content = new MultipartFormDataContent();
        var part = new ByteArrayContent(ImageFixtures.Jpeg());
        part.Headers.ContentType = new System.Net.Http.Headers.MediaTypeHeaderValue("image/jpeg");
        content.Add(part, "file", "photo.jpg");
        using var up = await _admin.SendRawAsync(HttpMethod.Post, "/api/uploads/images", content);
        var uploadId = (await up.Content.ReadFromJsonAsync<JsonElement>()).GetProperty("uploadId").GetString();
        using var created = await _admin.PostAsync("/api/assets",
            new { name = "Palm", categoryId = _trees, status = "GOOD", latitude = 24.7136, longitude = 46.6753, imageUploadId = uploadId });
        var details = await created.Content.ReadFromJsonAsync<JsonElement>();

        var item = (await Map()).GetProperty("items").EnumerateArray().Single();
        Assert.Matches("^[0-9a-f]{12}$", item.GetProperty("img").GetString());
        Assert.Equal(details.GetProperty("imageVersion").GetString(), item.GetProperty("img").GetString());
    }

    [Fact] // NFR-06: one compressed response; JSON elsewhere stays uncompressed (no secrets in compressed bodies)
    public async Task Map_data_is_gzip_compressed()
    {
        await TestData.AddAssetsAsync(_f, _trees, AssetStatus.Good, 200);
        using var req = new HttpRequestMessage(HttpMethod.Get, "/api/map/assets");
        req.Headers.AcceptEncoding.ParseAdd("gzip");
        using var r = await _admin.Client.SendAsync(req);
        Assert.Equal(HttpStatusCode.OK, r.StatusCode);
        Assert.Contains("gzip", r.Content.Headers.ContentEncoding);
        await using var gz = new GZipStream(await r.Content.ReadAsStreamAsync(), CompressionMode.Decompress);
        var body = await JsonSerializer.DeserializeAsync<JsonElement>(gz);
        Assert.Equal(200, body.GetProperty("total").GetInt32());
        Assert.Equal("no-store", r.Headers.CacheControl?.ToString());

        using var me = new HttpRequestMessage(HttpMethod.Get, "/api/auth/me");
        me.Headers.AcceptEncoding.ParseAdd("gzip");
        using var meRes = await _admin.Client.SendAsync(me);
        Assert.Empty(meRes.Content.Headers.ContentEncoding); // carries the CSRF token: never compressed
    }

    [Fact] // roles and errors: Viewer reads; anonymous 401; a wrong filter 400 like the list
    public async Task Viewer_reads_anonymous_401_bad_filter_400()
    {
        await TestData.AddAssetAsync(_f, _trees, "Palm", Day(0));
        using var viewer = await ApiSession.LoginAsync(_f, "viewer", Pw);
        Assert.Equal(1, (await Map("", viewer)).GetProperty("total").GetInt32());

        using var anon = _f.CreateClient();
        using var a = await anon.GetAsync(new Uri("/api/map/assets", UriKind.Relative));
        Assert.Equal(HttpStatusCode.Unauthorized, a.StatusCode);

        using var bad = await _admin.GetAsync("/api/map/assets?from=2026-11-30&to=2026-11-01");
        Assert.Equal(HttpStatusCode.BadRequest, bad.StatusCode);
        Assert.Contains("MSG-15", await bad.Content.ReadAsStringAsync(), StringComparison.Ordinal);
    }
}
