using System.Net;
using System.Net.Http.Json;
using System.Text;
using GeoAssets.Application.Domain;

namespace GeoAssets.ApiTests;

// BUG-01 (#60) regression + CSRF gap tests (TC-28, TC-54; technical-spec 5.1, ADR-05).
public sealed class RequestBodyAndCsrfTests
{
    private const string Pw = "Riyadh2026";

    private static async Task AssertEnvelopeWithoutInternals(HttpResponseMessage res)
    {
        Assert.Equal(HttpStatusCode.BadRequest, res.StatusCode);
        var (type, _, raw) = await ApiSession.ErrorOf(res);
        Assert.Equal("validation", type);
        Assert.Contains("\"field\":\"body\",\"code\":\"MSG-28\"", raw, StringComparison.Ordinal);
        foreach (var leak in new[] { "GeoAssets.", "LineNumber", "$.", "rfc9110", "traceId" })
            Assert.DoesNotContain(leak, raw, StringComparison.Ordinal);
    }

    private static StringContent Json(string body) => new(body, Encoding.UTF8, "application/json");

    [Theory] // BUG-01: malformed JSON, unknown field, empty body
    [InlineData("{\"nameAr\":")]
    [InlineData("{\"nameAr\":\"a\",\"nameEn\":\"b\",\"isAdmin\":true}")]
    [InlineData("")]
    public async Task Invalid_body_on_a_protected_endpoint_gives_the_envelope(string body)
    {
        await using var f = new ApiFactory();
        await TestData.AddUserAsync(f, "admin", Pw, Role.Admin);
        using var admin = await ApiSession.LoginAsync(f, "admin", Pw);

        using var res = await admin.SendRawAsync(HttpMethod.Post, "/api/categories", Json(body));
        await AssertEnvelopeWithoutInternals(res);
    }

    [Fact] // BUG-01: login (anonymous) with malformed JSON
    public async Task Invalid_body_on_login_gives_the_envelope()
    {
        await using var f = new ApiFactory();
        using var client = f.CreateApiClient();
        using var res = await client.PostAsync(new Uri("/api/auth/login", UriKind.Relative), Json("{\"username\":"));
        await AssertEnvelopeWithoutInternals(res);
    }

    [Fact] // TC-28 gap: missing token → 403 csrf for PUT, PATCH and DELETE too
    public async Task Missing_csrf_token_is_refused_for_put_patch_and_delete()
    {
        await using var f = new ApiFactory();
        await TestData.AddUserAsync(f, "admin", Pw, Role.Admin);
        var viewerId = await TestData.AddUserAsync(f, "viewer1", Pw, Role.Viewer);
        using var admin = await ApiSession.LoginAsync(f, "admin", Pw);
        using (var c = await admin.PostAsync("/api/categories", new { nameAr = "أشجار", nameEn = "Trees" })) Assert.Equal(HttpStatusCode.Created, c.StatusCode);

        var cases = new (HttpMethod Method, string Path, object? Body)[]
        {
            (HttpMethod.Put, "/api/categories/1", new { nameAr = "س", nameEn = "S" }),
            (HttpMethod.Patch, $"/api/users/{viewerId}", new { fullName = "X" }),
            (HttpMethod.Delete, "/api/categories/1", null),
        };
        foreach (var (method, path, body) in cases)
        {
            using var req = new HttpRequestMessage(method, path);
            if (body is not null) req.Content = JsonContent.Create(body);
            using var res = await admin.Client.SendAsync(req); // no X-CSRF-TOKEN
            Assert.Equal(HttpStatusCode.Forbidden, res.StatusCode);
            Assert.Equal("csrf", (await ApiSession.ErrorOf(res)).Type);
        }

        // Nothing changed: the category is still there with its old names.
        var list = await admin.Client.GetStringAsync(new Uri("/api/categories", UriKind.Relative));
        Assert.Contains("Trees", list, StringComparison.Ordinal);
    }

    [Fact] // TC-28 gap: a valid token from another session is refused
    public async Task Csrf_token_from_another_session_is_refused()
    {
        await using var f = new ApiFactory();
        await TestData.AddUserAsync(f, "admin", Pw, Role.Admin);
        await TestData.AddUserAsync(f, "admin2", Pw, Role.Admin);
        using var a = await ApiSession.LoginAsync(f, "admin", Pw);
        using var b = await ApiSession.LoginAsync(f, "admin2", Pw);
        using var sameUserOtherSession = await ApiSession.LoginAsync(f, "admin", Pw);

        foreach (var victim in new[] { b, sameUserOtherSession })
        {
            using var req = new HttpRequestMessage(HttpMethod.Post, "/api/categories") { Content = JsonContent.Create(new { nameAr = "أشجار", nameEn = "Trees" }) };
            req.Headers.Add("X-CSRF-TOKEN", a.CsrfToken); // session A's token, sent with another session's cookies
            using var res = await victim.Client.SendAsync(req);
            Assert.Equal(HttpStatusCode.Forbidden, res.StatusCode);
            Assert.Equal("csrf", (await ApiSession.ErrorOf(res)).Type);
        }

        using var own = await a.PostAsync("/api/categories", new { nameAr = "أشجار", nameEn = "Trees" });
        Assert.Equal(HttpStatusCode.Created, own.StatusCode); // the token works in its own session
    }
}
