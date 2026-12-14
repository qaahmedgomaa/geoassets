using System.Net;
using System.Net.Http.Json;
using System.Text.Json;
using GeoAssets.Application.Domain;
using GeoAssets.Data;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.DependencyInjection;

namespace GeoAssets.ApiTests;

// T-16 (Refs #26): F-04 / F-06 asset API — TC-38 … TC-46, TC-87 (asset limits), TC-88 (asset part).
public sealed class AssetsApiTests
{
    private const string Pw = "Riyadh2026";
    private const double Lat = 24.713600, Lon = 46.675300;       // Riyadh
    private const double MetreLat = 1 / 111_194.93;               // ≈ 1 m of latitude (R = 6,371,000 m)

    private sealed record Ctx(ApiFactory F, ApiSession Admin, int Trees, int Lights) : IAsyncDisposable
    {
        public async ValueTask DisposeAsync() { Admin.Dispose(); await F.DisposeAsync(); }
    }

    private static async Task<Ctx> StartAsync(DateTimeOffset? now = null)
    {
        var f = new ApiFactory();
        if (now is { } t) f.Clock.SetUtcNow(t); // before login: moving the clock later would end the session (idle 30 min)
        await TestData.AddUserAsync(f, "admin", Pw, Role.Admin);
        var admin = await ApiSession.LoginAsync(f, "admin", Pw);
        return new Ctx(f, admin, await Category(admin, "أشجار", "Trees"), await Category(admin, "إنارة", "Lights"));
    }

    private static async Task<int> Category(ApiSession s, string ar, string en)
    {
        using var r = await s.PostAsync("/api/categories", new { nameAr = ar, nameEn = en });
        return (await r.Content.ReadFromJsonAsync<JsonElement>()).GetProperty("id").GetInt32();
    }

    private static object Body(int category, string name = "نخلة 1", double lat = Lat, double lon = Lon, string status = "GOOD", string? notes = null, bool? confirm = null) =>
        new { name, categoryId = category, status, latitude = lat, longitude = lon, notes, confirmNearby = confirm };

    private static async Task<JsonElement> Created(HttpResponseMessage r)
    {
        Assert.Equal(HttpStatusCode.Created, r.StatusCode);
        return await r.Content.ReadFromJsonAsync<JsonElement>();
    }

    private static async Task<string> Raw(HttpResponseMessage r) => await r.Content.ReadAsStringAsync();

    [Fact] // TC-38 (API part; list, map and dashboard come with T-18, T-22, T-24)
    public async Task Create_sets_number_and_riyadh_date_and_accepts_duplicate_names()
    {
        await using var c = await StartAsync(new DateTimeOffset(2026, 12, 14, 21, 30, 0, TimeSpan.Zero)); // 00:30 in Riyadh on the 15th

        using var r1 = await c.Admin.PostAsync("/api/assets", Body(c.Trees, notes: "  بجانب البوابة  "));
        var a1 = await Created(r1);
        Assert.Equal("GA-000001", a1.GetProperty("assetNumber").GetString());
        Assert.Equal("2026-12-15", a1.GetProperty("registrationDate").GetString());
        Assert.Equal("بجانب البوابة", a1.GetProperty("notes").GetString());
        Assert.Equal("Trees", a1.GetProperty("category").GetProperty("nameEn").GetString());
        Assert.False(a1.GetProperty("hasImage").GetBoolean());

        using var r2 = await c.Admin.PostAsync("/api/assets", Body(c.Trees, lat: Lat + (50 * MetreLat))); // same name, 50 m away
        Assert.Equal("GA-000002", (await Created(r2)).GetProperty("assetNumber").GetString());
    }

    [Fact] // TC-39 + TC-87 asset limits
    public async Task Create_validation_returns_all_field_errors_at_once()
    {
        await using var c = await StartAsync();
        using (var r = await c.Admin.PostAsync("/api/assets", new { name = " ", notes = new string('ن', 1001) }))
        {
            Assert.Equal(HttpStatusCode.BadRequest, r.StatusCode);
            var raw = await Raw(r);
            foreach (var expected in new[] { "\"field\":\"name\",\"code\":\"MSG-01\"", "\"field\":\"categoryId\",\"code\":\"MSG-01\"", "\"field\":\"status\",\"code\":\"MSG-01\"", "\"field\":\"location\",\"code\":\"MSG-07\"", "\"field\":\"notes\",\"code\":\"MSG-02\"" })
                Assert.Contains(expected, raw, StringComparison.Ordinal);
        }
        using (var r = await c.Admin.PostAsync("/api/assets", Body(c.Trees, name: new string('ن', 101))))
            Assert.Contains("\"field\":\"name\",\"code\":\"MSG-02\"", await Raw(r), StringComparison.Ordinal);
        using (var r = await c.Admin.PostAsync("/api/assets", Body(c.Trees, status: "BROKEN")))
            Assert.Contains("\"field\":\"status\",\"code\":\"MSG-01\"", await Raw(r), StringComparison.Ordinal);
        using (var r = await c.Admin.PostAsync("/api/assets", Body(9999)))
            Assert.Contains("\"field\":\"categoryId\",\"code\":\"MSG-01\"", await Raw(r), StringComparison.Ordinal); // DQ-11 (c)
        using (var r = await c.Admin.PostAsync("/api/assets", new { name = "x", categoryId = c.Trees, status = "GOOD", latitude = Lat }))
            Assert.Contains("\"field\":\"location\",\"code\":\"MSG-07\"", await Raw(r), StringComparison.Ordinal);

        using var ok = await c.Admin.PostAsync("/api/assets", Body(c.Trees, name: new string('ن', 99) + "😀", notes: new string('ن', 1000))); // limits in code points
        await Created(ok);
    }

    [Fact] // TC-40
    public async Task Number_and_registration_date_cannot_be_sent()
    {
        await using var c = await StartAsync();
        var id = (await Created(await c.Admin.PostAsync("/api/assets", Body(c.Trees))))
            .GetProperty("id").GetInt32();

        using (var r = await c.Admin.PostAsync("/api/assets", new { name = "x", categoryId = c.Trees, status = "GOOD", latitude = Lat, longitude = Lon + 0.01, assetNumber = "GA-999999" }))
            Assert.Equal(HttpStatusCode.BadRequest, r.StatusCode);
        using (var r = await c.Admin.PutAsync($"/api/assets/{id}", new { name = "x", categoryId = c.Trees, status = "GOOD", latitude = Lat, longitude = Lon, registrationDate = "2020-01-01" }))
            Assert.Equal(HttpStatusCode.BadRequest, r.StatusCode);
        using (var r = await c.Admin.PutAsync($"/api/assets/{id}", Body(c.Trees, name: "Renamed", status: "OUT_OF_SERVICE")))
        {
            var a = await r.Content.ReadFromJsonAsync<JsonElement>();
            Assert.Equal("GA-000001", a.GetProperty("assetNumber").GetString());
            Assert.Equal("Renamed", a.GetProperty("name").GetString());
        }
    }

    [Fact] // TC-41 (DR-13 regression through the API)
    public async Task Location_outside_saudi_arabia_is_refused_on_create_and_edit()
    {
        await using var c = await StartAsync();
        using (var r = await c.Admin.PostAsync("/api/assets", Body(c.Trees, lat: 31.945400, lon: 35.928400)))
        {
            Assert.Equal(HttpStatusCode.BadRequest, r.StatusCode);
            Assert.Contains("\"field\":\"location\",\"code\":\"MSG-06\"", await Raw(r), StringComparison.Ordinal);
        }
        var id = (await Created(await c.Admin.PostAsync("/api/assets", Body(c.Trees)))).GetProperty("id").GetInt32();
        using (var r = await c.Admin.PutAsync($"/api/assets/{id}", Body(c.Trees, lat: 31.945400, lon: 35.928400)))
            Assert.Contains("MSG-06", await Raw(r), StringComparison.Ordinal);
        using var d = await c.Admin.GetAsync($"/api/assets/{id}");
        Assert.Equal(Lat, (await d.Content.ReadFromJsonAsync<JsonElement>()).GetProperty("latitude").GetDouble());
        await using var scope = c.F.Services.CreateAsyncScope();
        Assert.Equal(1, await scope.ServiceProvider.GetRequiredService<GeoAssetsDbContext>().Assets.CountAsync()); // nothing else saved
    }

    [Fact] // TC-42
    public async Task Nearby_warning_rules()
    {
        await using var c = await StartAsync();
        await Created(await c.Admin.PostAsync("/api/assets", Body(c.Trees, name: "Palm 3")));
        var archived = (await Created(await c.Admin.PostAsync("/api/assets", Body(c.Lights, lat: Lat + (40 * MetreLat))))).GetProperty("id").GetInt32();
        using (await c.Admin.DeleteAsync($"/api/assets/{archived}")) { }

        using (var r = await c.Admin.PostAsync("/api/assets", Body(c.Trees, lat: Lat + (6 * MetreLat))))
        {
            Assert.Equal(HttpStatusCode.Conflict, r.StatusCode);
            var e = (await r.Content.ReadFromJsonAsync<JsonElement>()).GetProperty("error");
            Assert.Equal("nearby", e.GetProperty("type").GetString());
            Assert.Equal("MSG-09", e.GetProperty("code").GetString());
            var hit = e.GetProperty("nearby")[0];
            Assert.Equal("GA-000001", hit.GetProperty("assetNumber").GetString());
            Assert.Equal("Palm 3", hit.GetProperty("name").GetString());
            Assert.Equal(6.0, hit.GetProperty("distanceM").GetDouble(), 1);
        }
        await Created(await c.Admin.PostAsync("/api/assets", Body(c.Trees, lat: Lat + (6 * MetreLat), confirm: true)));    // Save anyway (BR-09)
        await Created(await c.Admin.PostAsync("/api/assets", Body(c.Trees, lat: Lat - (11 * MetreLat))));                  // 11 m: no warning
        await Created(await c.Admin.PostAsync("/api/assets", Body(c.Lights, lat: Lat + (2 * MetreLat))));                  // other category
        await Created(await c.Admin.PostAsync("/api/assets", Body(c.Lights, lat: Lat + (42 * MetreLat))));                 // archived neighbour 2 m away
    }

    [Fact] // TC-43
    public async Task Edit_runs_the_nearby_check_only_when_location_or_category_changes()
    {
        await using var c = await StartAsync();
        var palm = (await Created(await c.Admin.PostAsync("/api/assets", Body(c.Trees, name: "Palm")))).GetProperty("id").GetInt32();
        var near = (await Created(await c.Admin.PostAsync("/api/assets", Body(c.Trees, name: "Near", lat: Lat + (5 * MetreLat), confirm: true)))).GetProperty("id").GetInt32();
        var lamp = (await Created(await c.Admin.PostAsync("/api/assets", Body(c.Lights, name: "Lamp", lat: Lat + (3 * MetreLat))))).GetProperty("id").GetInt32();
        var lone = (await Created(await c.Admin.PostAsync("/api/assets", Body(c.Trees, name: "Lone", lat: Lat + (500 * MetreLat))))).GetProperty("id").GetInt32();

        using (var r = await c.Admin.PutAsync($"/api/assets/{near}", Body(c.Trees, name: "Near renamed", lat: Lat + (5 * MetreLat), status: "NEEDS_MAINTENANCE", notes: "n")))
            Assert.Equal(HttpStatusCode.OK, r.StatusCode);                                     // no location / category change → no check
        using (var r = await c.Admin.PutAsync($"/api/assets/{lone}", Body(c.Trees, name: "Lone", lat: Lat + (503 * MetreLat))))
            Assert.Equal(HttpStatusCode.OK, r.StatusCode);                                     // moved 3 m, nothing near
        using (var r = await c.Admin.PutAsync($"/api/assets/{lamp}", Body(c.Trees, name: "Lamp", lat: Lat + (3 * MetreLat))))
            Assert.Equal(HttpStatusCode.Conflict, r.StatusCode);                               // category changed into Palm / Near
        using (var r = await c.Admin.PutAsync($"/api/assets/{palm}", Body(c.Trees, name: "Palm", lat: Lat + (1 * MetreLat))))
        {
            var e = (await r.Content.ReadFromJsonAsync<JsonElement>()).GetProperty("error");
            Assert.DoesNotContain(e.GetProperty("nearby").EnumerateArray(), h => h.GetProperty("id").GetInt32() == palm); // excludes itself
        }
    }

    [Fact] // TC-44 (API part) + TC-46
    public async Task Edit_and_details()
    {
        await using var c = await StartAsync();
        var id = (await Created(await c.Admin.PostAsync("/api/assets", Body(c.Trees, name: "Palm", notes: "old")))).GetProperty("id").GetInt32();
        using (await c.Admin.PutAsync($"/api/assets/{id}", Body(c.Trees, name: "Palm 2", status: "OUT_OF_SERVICE", notes: " "))) { }

        await TestData.AddUserAsync(c.F, "viewer1", Pw, Role.Viewer);
        using var viewer = await ApiSession.LoginAsync(c.F, "viewer1", Pw);
        var d = await viewer.Client.GetFromJsonAsync<JsonElement>(new Uri($"/api/assets/{id}", UriKind.Relative));
        Assert.Equal("Palm 2", d.GetProperty("name").GetString());
        Assert.Equal("OUT_OF_SERVICE", d.GetProperty("status").GetString());
        Assert.False(d.TryGetProperty("notes", out _));                                        // blank notes → none
        Assert.Equal(Lat, d.GetProperty("latitude").GetDouble());
        Assert.Equal(Lon, d.GetProperty("longitude").GetDouble());
        Assert.False(d.GetProperty("hasImage").GetBoolean());
        Assert.True(d.TryGetProperty("updatedAt", out _));

        using (var r = await viewer.GetAsync("/api/assets/9999"))
        {
            Assert.Equal(HttpStatusCode.NotFound, r.StatusCode);
            Assert.Equal("MSG-16", (await ApiSession.ErrorOf(r)).Code);
        }
        using (var r = await viewer.PutAsync($"/api/assets/{id}", Body(c.Trees))) Assert.Equal(HttpStatusCode.Forbidden, r.StatusCode); // BR-12
    }

    [Fact] // TC-45 (API part) + DQ-11 (b)
    public async Task Delete_archives_and_hides_the_asset()
    {
        await using var c = await StartAsync();
        var id = (await Created(await c.Admin.PostAsync("/api/assets", Body(c.Trees)))).GetProperty("id").GetInt32();

        await TestData.AddUserAsync(c.F, "viewer1", Pw, Role.Viewer);
        using var viewer = await ApiSession.LoginAsync(c.F, "viewer1", Pw);
        using (var r = await viewer.DeleteAsync($"/api/assets/{id}")) Assert.Equal(HttpStatusCode.Forbidden, r.StatusCode);

        using (var r = await c.Admin.DeleteAsync($"/api/assets/{id}")) Assert.Equal(HttpStatusCode.NoContent, r.StatusCode);
        using (var r = await c.Admin.GetAsync($"/api/assets/{id}")) Assert.Equal("MSG-16", (await ApiSession.ErrorOf(r)).Code);
        using (var r = await c.Admin.PutAsync($"/api/assets/{id}", Body(c.Trees))) Assert.Equal(HttpStatusCode.NotFound, r.StatusCode); // edit of archived
        using (var r = await c.Admin.DeleteAsync($"/api/assets/{id}")) Assert.Equal(HttpStatusCode.NotFound, r.StatusCode);
        using (var r = await c.Admin.PostAsync($"/api/assets/{id}/restore")) Assert.Equal(HttpStatusCode.NotFound, r.StatusCode); // BR-05

        await Created(await c.Admin.PostAsync("/api/assets", Body(c.Trees))); // archived asset is not nearby (BR-04)
        await using var scope = c.F.Services.CreateAsyncScope();
        var row = await scope.ServiceProvider.GetRequiredService<GeoAssetsDbContext>().Assets.SingleAsync(a => a.Id == id);
        Assert.True(row.IsArchived);                                                           // archived, not deleted
    }

    [Theory] // TC-88 (asset part)
    [InlineData("../../etc/passwd")]
    [InlineData("..%2F..%2Fdata%2Fgeoassets.db")]
    [InlineData("not-a-guid")]
    [InlineData("3f2504e0-4f89-11d3-9a0c-0305e82c3301")]
    public async Task Unknown_or_unsafe_image_upload_id_is_refused(string uploadId)
    {
        await using var c = await StartAsync();
        using var r = await c.Admin.PostAsync("/api/assets", new { name = "x", categoryId = c.Trees, status = "GOOD", latitude = Lat, longitude = Lon, imageUploadId = uploadId });
        Assert.Equal(HttpStatusCode.BadRequest, r.StatusCode);
        Assert.Contains("\"field\":\"image\",\"code\":\"MSG-08\"", await Raw(r), StringComparison.Ordinal);
    }

    [Fact] // TC-88: odd IDs never give a stack trace
    public async Task Non_numeric_and_negative_ids_give_404_without_details()
    {
        await using var c = await StartAsync();
        foreach (var path in new[] { "/api/assets/abc", "/api/assets/-1", "/api/assets/0" })
        {
            using var r = await c.Admin.GetAsync(path);
            Assert.Equal(HttpStatusCode.NotFound, r.StatusCode);
            Assert.DoesNotContain("at GeoAssets", await Raw(r), StringComparison.Ordinal);
        }
    }
}
