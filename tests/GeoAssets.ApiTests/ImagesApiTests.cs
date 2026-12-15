using System.Net;
using System.Net.Http.Headers;
using System.Net.Http.Json;
using System.Text.Json;
using GeoAssets.Application.Domain;
using GeoAssets.Tests.Fixtures;

namespace GeoAssets.ApiTests;

// T-17 (Refs #27): TC-47, TC-87 image limit, TC-88 image part (REQ-AST-07, BR-03, NFR-07, NFR-08).
public sealed class ImagesApiTests
{
    private const string Pw = "Riyadh2026";
    private const int Max = 5_242_880;

    private static async Task<(ApiFactory F, ApiSession Admin, int Category)> StartAsync()
    {
        var f = new ApiFactory();
        await TestData.AddUserAsync(f, "admin", Pw, Role.Admin);
        var admin = await ApiSession.LoginAsync(f, "admin", Pw);
        using var r = await admin.PostAsync("/api/categories", new { nameAr = "أشجار", nameEn = "Trees" });
        return (f, admin, (await r.Content.ReadFromJsonAsync<JsonElement>()).GetProperty("id").GetInt32());
    }

    private static async Task<HttpResponseMessage> Upload(ApiSession s, byte[] file, string fileName = "photo.jpg", string type = "image/jpeg")
    {
        using var content = new MultipartFormDataContent();
        var part = new ByteArrayContent(file);
        part.Headers.ContentType = new MediaTypeHeaderValue(type);
        content.Add(part, "file", fileName);
        return await s.SendRawAsync(HttpMethod.Post, "/api/uploads/images", content);
    }

    private static async Task<string> UploadId(ApiSession s, byte[] file, string name = "photo.jpg")
    {
        using var r = await Upload(s, file, name);
        Assert.Equal(HttpStatusCode.Created, r.StatusCode);
        return (await r.Content.ReadFromJsonAsync<JsonElement>()).GetProperty("uploadId").GetString()!;
    }

    private static object Asset(int category, string? uploadId = null, bool? removeImage = null, double lat = 24.7136) =>
        removeImage is null
            ? new { name = "Palm", categoryId = category, status = "GOOD", latitude = lat, longitude = 46.6753, imageUploadId = uploadId }
            : new { name = "Palm", categoryId = category, status = "GOOD", latitude = lat, longitude = 46.6753, imageUploadId = uploadId, removeImage };

    private static string[] Files(ApiFactory f, string folder) =>
        Directory.Exists(Path.Combine(f.DataDir, folder)) ? Directory.GetFiles(Path.Combine(f.DataDir, folder)).Select(p => Path.GetFileName(p)).ToArray() : [];

    [Fact] // TC-87: 5,242,880 bytes accepted, 5,242,881 bytes refused (P-12), for JPG and PNG
    public async Task Size_limit_is_exactly_5_MB()
    {
        var (f, admin, _) = await StartAsync();
        await using var _f = f; using var _a = admin;
        await UploadId(admin, ImageFixtures.PadTo(ImageFixtures.Jpeg(), Max));
        await UploadId(admin, ImageFixtures.PadTo(ImageFixtures.Png(), Max), "photo.png");
        using var big = await Upload(admin, ImageFixtures.PadTo(ImageFixtures.Jpeg(), Max + 1));
        Assert.True(big.StatusCode == HttpStatusCode.RequestEntityTooLarge, $"{big.StatusCode} {await big.Content.ReadAsStringAsync()}");
        Assert.Contains("MSG-08", (await ApiSession.ErrorOf(big)).Raw, StringComparison.Ordinal);
    }

    [Fact] // TC-47: type by content
    public async Task Gif_pdf_and_corrupt_files_are_refused_with_MSG_08()
    {
        var (f, admin, _) = await StartAsync();
        await using var _f = f; using var _a = admin;
        foreach (var (file, name) in new[] { (ImageFixtures.Gif(), "a.gif"), (ImageFixtures.PdfNamedJpg(), "doc.jpg"), (ImageFixtures.CorruptJpeg(), "c.jpg") })
        {
            using var r = await Upload(admin, file, name);
            Assert.Equal(HttpStatusCode.BadRequest, r.StatusCode);
            Assert.Contains("\"field\":\"file\",\"code\":\"MSG-08\"", (await ApiSession.ErrorOf(r)).Raw, StringComparison.Ordinal);
        }
        using (var none = await admin.SendRawAsync(HttpMethod.Post, "/api/uploads/images", new MultipartFormDataContent()))
        {
            var raw = (await ApiSession.ErrorOf(none)).Raw;
            Assert.True(raw.Contains("MSG-08", StringComparison.Ordinal), raw);
        }
        Assert.Empty(Files(f, "tmp"));
    }

    [Fact] // TC-47: attach, read, replace (old files deleted), remove
    public async Task Attach_replace_and_remove()
    {
        var (f, admin, cat) = await StartAsync();
        await using var _f = f; using var _a = admin;
        var first = await UploadId(admin, ImageFixtures.Jpeg(1000, 500));
        Assert.Equal(2, Files(f, "tmp").Length);                                            // image + thumbnail

        using var created = await admin.PostAsync("/api/assets", Asset(cat, first));
        var body = await created.Content.ReadFromJsonAsync<JsonElement>();
        var id = body.GetProperty("id").GetInt32();
        Assert.True(body.GetProperty("hasImage").GetBoolean());
        Assert.Equal([$"{first}.jpg", $"{first}_thumb.jpg"], Files(f, "images").Order(StringComparer.Ordinal));
        Assert.Empty(Files(f, "tmp"));

        using (var img = await admin.GetAsync($"/api/assets/{id}/image"))
        {
            Assert.Equal(HttpStatusCode.OK, img.StatusCode);
            Assert.Equal("image/jpeg", img.Content.Headers.ContentType!.MediaType);
            Assert.Equal("nosniff", img.Headers.GetValues("X-Content-Type-Options").Single());
            AssertImageCaching(img);                                                         // ADR-06, #27
        }
        using (var thumb = await admin.GetAsync($"/api/assets/{id}/thumbnail"))
        {
            AssertImageCaching(thumb);
            using var bmp = SkiaSharp.SKBitmap.Decode(await thumb.Content.ReadAsByteArrayAsync());
            Assert.Equal(320, bmp.Width);
        }

        var second = await UploadId(admin, ImageFixtures.Png(), "new.png");
        using (var r = await admin.PutAsync($"/api/assets/{id}", Asset(cat, second))) Assert.Equal(HttpStatusCode.OK, r.StatusCode);
        Assert.Equal([$"{second}.png", $"{second}_thumb.png"], Files(f, "images").Order(StringComparer.Ordinal)); // old files deleted
        using (var img = await admin.GetAsync($"/api/assets/{id}/image")) Assert.Equal("image/png", img.Content.Headers.ContentType!.MediaType);

        using (var r = await admin.PutAsync($"/api/assets/{id}", Asset(cat, removeImage: true)))
            Assert.False((await r.Content.ReadFromJsonAsync<JsonElement>()).GetProperty("hasImage").GetBoolean());
        Assert.Empty(Files(f, "images"));
        using (var img = await admin.GetAsync($"/api/assets/{id}/image")) Assert.Equal(HttpStatusCode.NotFound, img.StatusCode);
    }

    // #27 (user decision 2026-12-15, ADR-06): images may be cached privately for an hour; everything else under /api
    // keeps no-store (the middleware sets it only when the controller set no Cache-Control).
    private static void AssertImageCaching(HttpResponseMessage r)
    {
        var cc = r.Headers.CacheControl!;
        Assert.True(cc.Private);
        Assert.Equal(TimeSpan.FromHours(1), cc.MaxAge);
        Assert.False(cc.NoStore);
    }

    [Fact] // #27: the image URL changes exactly when the photo is replaced (imageVersion), so a cached old photo is never shown
    public async Task Image_version_changes_only_when_the_photo_changes()
    {
        var (f, admin, cat) = await StartAsync();
        await using var _f = f; using var _a = admin;
        // Null properties are left out of the JSON (API setting), so "no version" = absent.
        static string? Version(JsonElement a) => a.TryGetProperty("imageVersion", out var v) ? v.GetString() : null;

        using var plain = await admin.PostAsync("/api/assets", Asset(cat, lat: 24.70));
        Assert.Null(Version(await plain.Content.ReadFromJsonAsync<JsonElement>()));          // no photo → no version

        using var created = await admin.PostAsync("/api/assets", Asset(cat, await UploadId(admin, ImageFixtures.Jpeg())));
        var a1 = await created.Content.ReadFromJsonAsync<JsonElement>();
        var id = a1.GetProperty("id").GetInt32();
        var v1 = Version(a1);
        Assert.Matches("^[0-9a-f]{12}$", v1!);

        using (var same = await admin.PutAsync($"/api/assets/{id}", new { name = "Renamed", categoryId = cat, status = "GOOD", latitude = 24.7136, longitude = 46.6753 }))
            Assert.Equal(v1, Version(await same.Content.ReadFromJsonAsync<JsonElement>()));   // other edit: same URL

        using (var replaced = await admin.PutAsync($"/api/assets/{id}", Asset(cat, await UploadId(admin, ImageFixtures.Png(), "new.png"))))
        {
            var v2 = Version(await replaced.Content.ReadFromJsonAsync<JsonElement>());
            Assert.NotEqual(v1, v2);                                                          // new photo: new URL
            using var get = await admin.GetAsync($"/api/assets/{id}");
            Assert.Equal(v2, Version(await get.Content.ReadFromJsonAsync<JsonElement>()));
        }
    }

    [Fact] // #27: JSON, errors and a missing image keep no-store
    public async Task Json_and_errors_keep_no_store()
    {
        var (f, admin, cat) = await StartAsync();
        await using var _f = f; using var _a = admin;
        using var created = await admin.PostAsync("/api/assets", Asset(cat));
        var id = (await created.Content.ReadFromJsonAsync<JsonElement>()).GetProperty("id").GetInt32();
        using var json = await admin.GetAsync($"/api/assets/{id}");
        using var noImage = await admin.GetAsync($"/api/assets/{id}/image");
        Assert.Equal(HttpStatusCode.NotFound, noImage.StatusCode);
        foreach (var r in new[] { json, noImage }) Assert.True(r.Headers.CacheControl?.NoStore);
    }

    [Fact] // TC-47: image routes need login; archived → 404, image kept on disk (BR-04); Viewer cannot upload (BR-12)
    public async Task Image_access_rules()
    {
        var (f, admin, cat) = await StartAsync();
        await using var _f = f; using var _a = admin;
        using var created = await admin.PostAsync("/api/assets", Asset(cat, await UploadId(admin, ImageFixtures.Jpeg())));
        var id = (await created.Content.ReadFromJsonAsync<JsonElement>()).GetProperty("id").GetInt32();

        using (var anon = await f.CreateApiClient().GetAsync(new Uri($"/api/assets/{id}/image", UriKind.Relative)))
            Assert.Equal(HttpStatusCode.Unauthorized, anon.StatusCode);

        await TestData.AddUserAsync(f, "viewer1", Pw, Role.Viewer);
        using var viewer = await ApiSession.LoginAsync(f, "viewer1", Pw);
        using (var v = await viewer.GetAsync($"/api/assets/{id}/thumbnail")) Assert.Equal(HttpStatusCode.OK, v.StatusCode);
        using (var up = await Upload(viewer, ImageFixtures.Jpeg())) Assert.Equal(HttpStatusCode.Forbidden, up.StatusCode);

        using (await admin.DeleteAsync($"/api/assets/{id}")) { }
        using (var gone = await viewer.GetAsync($"/api/assets/{id}/image")) Assert.Equal(HttpStatusCode.NotFound, gone.StatusCode);
        Assert.Equal(2, Files(f, "images").Length);
    }

    [Fact] // TC-88: the client file name never reaches the disk
    public async Task Client_file_name_is_not_used_on_disk()
    {
        var (f, admin, _) = await StartAsync();
        await using var _f = f; using var _a = admin;
        await UploadId(admin, ImageFixtures.Jpeg(), "../../evil.jpg");
        Assert.All(Files(f, "tmp"), n => Assert.Matches("^[0-9a-f-]{36}(_thumb)?\\.jpg$", n));
        Assert.False(File.Exists(Path.Combine(f.DataDir, "..", "evil.jpg")));
    }
}
