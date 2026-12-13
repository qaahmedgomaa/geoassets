using System.Net;
using System.Net.Http.Json;
using System.Text.Json;
using GeoAssets.Application.Domain;

namespace GeoAssets.ApiTests;

// T-11 (Refs #22): F-03 categories — TC-35 … TC-37 (REQ-CAT-01 … 04, BR-11, BR-12, BR-15).
public sealed class CategoriesApiTests
{
    private const string Pw = "Riyadh2026";

    private static async Task<(ApiFactory F, ApiSession Admin)> StartAsync()
    {
        var f = new ApiFactory();
        await TestData.AddUserAsync(f, "admin", Pw, Role.Admin);
        return (f, await ApiSession.LoginAsync(f, "admin", Pw));
    }

    private static async Task<int> CreateAsync(ApiSession s, string nameAr, string nameEn)
    {
        using var res = await s.PostAsync("/api/categories", new { nameAr, nameEn });
        Assert.Equal(HttpStatusCode.Created, res.StatusCode);
        return (await res.Content.ReadFromJsonAsync<JsonElement>()).GetProperty("id").GetInt32();
    }

    private static async Task<string> CodesOf(HttpResponseMessage res) => (await ApiSession.ErrorOf(res)).Raw;

    [Fact] // TC-35
    public async Task Create_and_list_rules()
    {
        var (f, admin) = await StartAsync();
        await using var _f = f; using var _a = admin;
        await TestData.AddUserAsync(f, "viewer1", Pw, Role.Viewer);

        await CreateAsync(admin, "أشجار", "Trees");
        await CreateAsync(admin, "Lights", "إنارة"); // same text may appear as Arabic in one and English in another

        using (var sameAr = await admin.PostAsync("/api/categories", new { nameAr = " أشجار ", nameEn = "Plants" }))
        {
            Assert.Equal(HttpStatusCode.BadRequest, sameAr.StatusCode);
            Assert.Contains("\"field\":\"nameAr\",\"code\":\"MSG-18\"", await CodesOf(sameAr), StringComparison.Ordinal);
        }
        using (var sameEnCase = await admin.PostAsync("/api/categories", new { nameAr = "نباتات", nameEn = "trees" }))
            Assert.Contains("\"field\":\"nameEn\",\"code\":\"MSG-18\"", await CodesOf(sameEnCase), StringComparison.Ordinal);
        using (var missing = await admin.PostAsync("/api/categories", new { nameAr = "", nameEn = "Signs" }))
            Assert.Contains("\"field\":\"nameAr\",\"code\":\"MSG-01\"", await CodesOf(missing), StringComparison.Ordinal);
        using (var tooLong = await admin.PostAsync("/api/categories", new { nameAr = new string('ل', 51), nameEn = "Signs" }))
            Assert.Contains("MSG-02", await CodesOf(tooLong), StringComparison.Ordinal);
        await CreateAsync(admin, new string('ل', 50), "Signs"); // 50 = boundary, allowed

        using var viewer = await ApiSession.LoginAsync(f, "viewer1", Pw);
        var list = await viewer.Client.GetFromJsonAsync<JsonElement>(new Uri("/api/categories", UriKind.Relative));
        Assert.Equal(3, list.GetArrayLength());
        Assert.Contains(list.EnumerateArray(), c => c.GetProperty("nameAr").GetString() == "أشجار" && c.GetProperty("nameEn").GetString() == "Trees");
    }

    [Fact] // BR-12
    public async Task Viewer_cannot_change_categories()
    {
        var (f, admin) = await StartAsync();
        await using var _f = f; using var _a = admin;
        var id = await CreateAsync(admin, "أشجار", "Trees");
        await TestData.AddUserAsync(f, "viewer1", Pw, Role.Viewer);
        using var viewer = await ApiSession.LoginAsync(f, "viewer1", Pw);

        using (var r = await viewer.PostAsync("/api/categories", new { nameAr = "x", nameEn = "y" })) Assert.Equal(HttpStatusCode.Forbidden, r.StatusCode);
        using (var r = await viewer.PutAsync($"/api/categories/{id}", new { nameAr = "x", nameEn = "y" })) Assert.Equal(HttpStatusCode.Forbidden, r.StatusCode);
        using (var r = await viewer.DeleteAsync($"/api/categories/{id}")) Assert.Equal(HttpStatusCode.Forbidden, r.StatusCode);
    }

    [Fact] // TC-36 (asset details showing the new name: covered again in T-16 when the assets API exists)
    public async Task Rename_rules()
    {
        var (f, admin) = await StartAsync();
        await using var _f = f; using var _a = admin;
        var trees = await CreateAsync(admin, "أشجار", "Trees");
        await CreateAsync(admin, "إنارة", "Lights");

        using (var keep = await admin.PutAsync($"/api/categories/{trees}", new { nameAr = "أشجار", nameEn = "TREES" })) Assert.Equal(HttpStatusCode.OK, keep.StatusCode);
        using (var dup = await admin.PutAsync($"/api/categories/{trees}", new { nameAr = "إنارة", nameEn = "Trees" }))
            Assert.Contains("\"field\":\"nameAr\",\"code\":\"MSG-18\"", await CodesOf(dup), StringComparison.Ordinal);
        using (var ok = await admin.PutAsync($"/api/categories/{trees}", new { nameAr = "أشجار الشوارع", nameEn = "Street trees" })) Assert.Equal(HttpStatusCode.OK, ok.StatusCode);
        using (var missing = await admin.PutAsync("/api/categories/9999", new { nameAr = "س", nameEn = "S" })) Assert.Equal(HttpStatusCode.NotFound, missing.StatusCode);

        var list = await admin.Client.GetFromJsonAsync<JsonElement>(new Uri("/api/categories", UriKind.Relative));
        Assert.Contains(list.EnumerateArray(), c => c.GetProperty("id").GetInt32() == trees && c.GetProperty("nameEn").GetString() == "Street trees");
    }

    [Fact] // TC-37 (BR-11)
    public async Task Delete_rules()
    {
        var (f, admin) = await StartAsync();
        await using var _f = f; using var _a = admin;
        var unused = await CreateAsync(admin, "لوحات", "Signs");
        var usedActive = await CreateAsync(admin, "أشجار", "Trees");
        var usedArchived = await CreateAsync(admin, "إنارة", "Lights");
        await TestData.AddAssetAsync(f, usedActive);
        await TestData.AddAssetAsync(f, usedArchived, archived: true);

        using (var r = await admin.DeleteAsync($"/api/categories/{unused}")) Assert.Equal(HttpStatusCode.NoContent, r.StatusCode);
        foreach (var id in new[] { usedActive, usedArchived })
        {
            using var r = await admin.DeleteAsync($"/api/categories/{id}");
            Assert.Equal(HttpStatusCode.Conflict, r.StatusCode);
            Assert.Equal("MSG-19", (await ApiSession.ErrorOf(r)).Code);
        }
        using (var r = await admin.DeleteAsync($"/api/categories/{unused}")) Assert.Equal(HttpStatusCode.NotFound, r.StatusCode);
    }
}
