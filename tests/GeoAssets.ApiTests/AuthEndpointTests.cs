using System.Net;
using System.Net.Http.Json;
using System.Text.Json;
using GeoAssets.Application.Domain;

namespace GeoAssets.ApiTests;

// T-06 (Refs #20): TC-22 … TC-25, TC-53 (REQ-USR-01, REQ-USR-02, BR-19, BR-22).
public sealed class AuthEndpointTests
{
    private static Task<HttpResponseMessage> Login(HttpClient c, string username, string password) =>
        c.PostAsJsonAsync(new Uri("/api/auth/login", UriKind.Relative), new { username, password });

    private static async Task<(string Type, string? Code)> ErrorOf(HttpResponseMessage res)
    {
        using var json = JsonDocument.Parse(await res.Content.ReadAsStringAsync());
        var e = json.RootElement.GetProperty("error");
        return (e.GetProperty("type").GetString()!, e.TryGetProperty("code", out var c) ? c.GetString() : null);
    }

    private static string? SessionCookie(HttpResponseMessage res) =>
        res.Headers.TryGetValues("Set-Cookie", out var v)
            ? v.Select(x => x.Split(';')[0]).LastOrDefault(x => x.StartsWith("ga_sid=", StringComparison.Ordinal) && x.Length > "ga_sid=".Length)
            : null;

    [Theory] // TC-22
    [InlineData("ADMIN")]
    [InlineData("Admin")]
    [InlineData(" admin ")]
    public async Task Login_accepts_any_letter_case_and_returns_user_and_csrf_token(string typed)
    {
        await using var f = new ApiFactory();
        await TestData.AddUserAsync(f, "admin", "Riyadh2026", Role.Admin, fullName: "مدير النظام");
        using var client = f.CreateApiClient();

        using var res = await Login(client, typed, "Riyadh2026");

        Assert.Equal(HttpStatusCode.OK, res.StatusCode);
        var body = await res.Content.ReadFromJsonAsync<JsonElement>();
        Assert.Equal("admin", body.GetProperty("user").GetProperty("username").GetString());
        Assert.Equal("ADMIN", body.GetProperty("user").GetProperty("role").GetString());
        Assert.Equal("مدير النظام", body.GetProperty("user").GetProperty("fullName").GetString());
        Assert.False(string.IsNullOrEmpty(body.GetProperty("csrfToken").GetString()));
        Assert.False(body.GetProperty("user").TryGetProperty("passwordHash", out _));
    }

    [Theory] // TC-23: same answer for wrong password, wrong-case password and unknown username
    [InlineData("admin", "wrong-password")]
    [InlineData("admin", "riyadh2026")]
    [InlineData("nobody", "Riyadh2026")]
    public async Task Wrong_credentials_give_401_MSG_03(string username, string password)
    {
        await using var f = new ApiFactory();
        await TestData.AddUserAsync(f, "admin", "Riyadh2026", Role.Admin);
        using var client = f.CreateApiClient();

        using var res = await Login(client, username, password);

        Assert.Equal(HttpStatusCode.Unauthorized, res.StatusCode);
        Assert.Equal(("login", "MSG-03"), await ErrorOf(res));
    }

    [Fact] // TC-24 (BR-19)
    public async Task Inactive_user_with_correct_password_gets_401_MSG_04_and_wrong_password_still_MSG_03()
    {
        await using var f = new ApiFactory();
        await TestData.AddUserAsync(f, "sara", "Riyadh2026", Role.Viewer, active: false);
        using var client = f.CreateApiClient();

        using (var res = await Login(client, "sara", "Riyadh2026"))
            Assert.Equal(("login", "MSG-04"), await ErrorOf(res));
        using (var res = await Login(client, "sara", "bad-password"))
            Assert.Equal(("login", "MSG-03"), await ErrorOf(res));
    }

    [Fact]
    public async Task Missing_fields_give_400_MSG_01()
    {
        await using var f = new ApiFactory();
        using var client = f.CreateApiClient();
        using var res = await Login(client, "  ", "");

        Assert.Equal(HttpStatusCode.BadRequest, res.StatusCode);
        var body = await res.Content.ReadAsStringAsync();
        Assert.Contains("\"field\":\"username\"", body, StringComparison.Ordinal);
        Assert.Contains("\"field\":\"password\"", body, StringComparison.Ordinal);
        Assert.Contains("MSG-01", body, StringComparison.Ordinal);
    }

    [Fact] // TC-25
    public async Task Session_key_changes_at_login_and_logout_ends_the_session()
    {
        await using var f = new ApiFactory();
        await TestData.AddUserAsync(f, "admin", "Riyadh2026", Role.Admin);
        using var client = f.CreateApiClient();

        using var first = await Login(client, "admin", "Riyadh2026");
        using var second = await Login(client, "admin", "Riyadh2026");
        Assert.NotNull(SessionCookie(first));
        Assert.NotEqual(SessionCookie(first), SessionCookie(second));
        Assert.True(first.Headers.CacheControl?.NoStore);

        var token = (await second.Content.ReadFromJsonAsync<JsonElement>()).GetProperty("csrfToken").GetString();
        using var logout = new HttpRequestMessage(HttpMethod.Post, "/api/auth/logout");
        logout.Headers.Add("X-CSRF-TOKEN", token);
        using (var res = await client.SendAsync(logout)) Assert.Equal(HttpStatusCode.NoContent, res.StatusCode);

        using var me = await client.GetAsync(new Uri("/api/auth/me", UriKind.Relative));
        Assert.Equal(HttpStatusCode.Unauthorized, me.StatusCode);
    }

    [Fact]
    public async Task Me_returns_user_and_a_csrf_token()
    {
        await using var f = new ApiFactory();
        await TestData.AddUserAsync(f, "viewer1", "Riyadh2026", Role.Viewer);
        using var client = f.CreateApiClient();
        using (await Login(client, "viewer1", "Riyadh2026")) { }

        var body = await client.GetFromJsonAsync<JsonElement>(new Uri("/api/auth/me", UriKind.Relative));
        Assert.Equal("VIEWER", body.GetProperty("user").GetProperty("role").GetString());
        Assert.False(string.IsNullOrEmpty(body.GetProperty("csrfToken").GetString()));
    }

    [Fact] // TC-28: the Origin check also covers login
    public async Task Login_from_a_foreign_origin_is_refused()
    {
        await using var f = new ApiFactory();
        await TestData.AddUserAsync(f, "admin", "Riyadh2026", Role.Admin);
        using var client = f.CreateApiClient();
        using var req = new HttpRequestMessage(HttpMethod.Post, "/api/auth/login") { Content = JsonContent.Create(new { username = "admin", password = "Riyadh2026" }) };
        req.Headers.Add("Origin", "https://evil.example");

        using var res = await client.SendAsync(req);
        Assert.Equal(HttpStatusCode.Forbidden, res.StatusCode);
    }

    [Fact] // TC-53
    public async Task Config_requires_login_and_has_no_key_for_osm()
    {
        await using var f = new ApiFactory();
        await TestData.AddUserAsync(f, "viewer1", "Riyadh2026", Role.Viewer);
        using var client = f.CreateApiClient();
        using (var anon = await client.GetAsync(new Uri("/api/config", UriKind.Relative))) Assert.Equal(HttpStatusCode.Unauthorized, anon.StatusCode);

        using (await Login(client, "viewer1", "Riyadh2026")) { }
        var raw = await client.GetStringAsync(new Uri("/api/config", UriKind.Relative));
        using var json = JsonDocument.Parse(raw);
        var map = json.RootElement.GetProperty("map");
        Assert.Equal("arcgis", map.GetProperty("engine").GetString());
        Assert.Equal("osm", map.GetProperty("basemap").GetString());
        Assert.False(map.TryGetProperty("apiKey", out _));
        Assert.Equal(20, json.RootElement.GetProperty("pageSize").GetInt32());
        Assert.Equal(30, json.RootElement.GetProperty("sessionIdleMinutes").GetInt32());
    }

    [Fact] // TC-53: key only for esri
    public async Task Config_returns_the_key_only_for_esri()
    {
        await using var f = new ApiFactoryWith(("Map:Basemap", "esri"), ("Map:EsriApiKey", "dev-key-123"));
        await TestData.AddUserAsync(f, "viewer1", "Riyadh2026", Role.Viewer);
        using var client = f.CreateApiClient();
        using (await Login(client, "viewer1", "Riyadh2026")) { }

        var map = (await client.GetFromJsonAsync<JsonElement>(new Uri("/api/config", UriKind.Relative))).GetProperty("map");
        Assert.Equal("dev-key-123", map.GetProperty("apiKey").GetString());
    }
}
