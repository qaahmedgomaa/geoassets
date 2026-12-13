using System.Net;
using System.Net.Http.Json;
using System.Text;
using System.Text.Json;

namespace GeoAssets.ApiTests;

// T-05 (Refs #19): TC-26 idle timeout, TC-28 CSRF, TC-21 start-up role check; roles and deactivation (DQ-06, TQ-03).
public sealed class AuthTests
{
    private static async Task<(string Type, string? Code)> ErrorOf(HttpResponseMessage res)
    {
        using var json = JsonDocument.Parse(await res.Content.ReadAsStringAsync());
        var e = json.RootElement.GetProperty("error");
        return (e.GetProperty("type").GetString()!, e.TryGetProperty("code", out var c) ? c.GetString() : null);
    }

    private static async Task<int> SignInAsync(HttpClient client, string role)
    {
        using var res = await client.PostAsync(new Uri($"/api/test/signin?role={role}", UriKind.Relative), null);
        res.EnsureSuccessStatusCode();
        return (await res.Content.ReadFromJsonAsync<JsonElement>()).GetProperty("userId").GetInt32();
    }

    private static async Task<string> CsrfAsync(HttpClient client) =>
        (await client.GetFromJsonAsync<JsonElement>(new Uri("/api/test/csrf", UriKind.Relative))).GetProperty("csrfToken").GetString()!;

    [Fact]
    public async Task Anonymous_gets_401_json_not_a_redirect()
    {
        await using var f = new ApiFactory();
        using var client = f.CreateApiClient();
        using var res = await client.GetAsync(new Uri("/api/test/viewer", UriKind.Relative));

        Assert.Equal(HttpStatusCode.Unauthorized, res.StatusCode);
        Assert.Equal(("auth", "MSG-05"), await ErrorOf(res));
    }

    [Fact]
    public async Task Viewer_gets_403_MSG_17_on_admin_endpoint_and_admin_passes()
    {
        await using var f = new ApiFactory();
        using var viewer = f.CreateApiClient();
        await SignInAsync(viewer, "VIEWER");
        using var res = await viewer.GetAsync(new Uri("/api/test/admin", UriKind.Relative));
        Assert.Equal(HttpStatusCode.Forbidden, res.StatusCode);
        Assert.Equal(("forbidden", "MSG-17"), await ErrorOf(res));

        using var admin = f.CreateApiClient();
        await SignInAsync(admin, "ADMIN");
        using var ok = await admin.GetAsync(new Uri("/api/test/admin", UriKind.Relative));
        Assert.Equal(HttpStatusCode.OK, ok.StatusCode);
    }

    [Fact] // TC-26, DQ-07
    public async Task Idle_31_minutes_gives_401_and_activity_at_29_minutes_renews()
    {
        await using var f = new ApiFactory();
        using var client = f.CreateApiClient();
        await SignInAsync(client, "VIEWER");

        f.Clock.Advance(TimeSpan.FromMinutes(29));
        using (var r1 = await client.GetAsync(new Uri("/api/test/viewer", UriKind.Relative))) Assert.Equal(HttpStatusCode.OK, r1.StatusCode);
        f.Clock.Advance(TimeSpan.FromMinutes(29));
        using (var r2 = await client.GetAsync(new Uri("/api/test/viewer", UriKind.Relative))) Assert.Equal(HttpStatusCode.OK, r2.StatusCode);
        f.Clock.Advance(TimeSpan.FromMinutes(31));
        using var r3 = await client.GetAsync(new Uri("/api/test/viewer", UriKind.Relative));
        Assert.Equal(HttpStatusCode.Unauthorized, r3.StatusCode);
        Assert.Equal(("auth", "MSG-05"), await ErrorOf(r3));
    }

    [Fact] // DQ-06: a deactivated user is treated as anonymous at the next request
    public async Task Deactivated_user_gets_401_at_next_request()
    {
        await using var f = new ApiFactory();
        using var client = f.CreateApiClient();
        var id = await SignInAsync(client, "ADMIN");
        using (await client.PostAsync(new Uri($"/api/test/users/{id}/deactivate", UriKind.Relative), null)) { }

        using var res = await client.GetAsync(new Uri("/api/test/viewer", UriKind.Relative));
        Assert.Equal(HttpStatusCode.Unauthorized, res.StatusCode);
    }

    [Fact] // TQ-03: the role is read from the database at every request
    public async Task Role_change_takes_effect_at_next_request()
    {
        await using var f = new ApiFactory();
        using var client = f.CreateApiClient();
        var id = await SignInAsync(client, "ADMIN");
        using (await client.PostAsync(new Uri($"/api/test/users/{id}/role/VIEWER", UriKind.Relative), null)) { }

        using var res = await client.GetAsync(new Uri("/api/test/admin", UriKind.Relative));
        Assert.Equal(HttpStatusCode.Forbidden, res.StatusCode);
    }

    [Fact] // TC-28
    public async Task Unsafe_request_without_or_with_wrong_csrf_token_is_403_and_valid_token_passes()
    {
        await using var f = new ApiFactory();
        using var client = f.CreateApiClient();
        await SignInAsync(client, "ADMIN");

        using (var none = await client.PostAsync(new Uri("/api/test/admin-write", UriKind.Relative), JsonContent.Create(new { })))
        {
            Assert.Equal(HttpStatusCode.Forbidden, none.StatusCode);
            Assert.Equal("csrf", (await ErrorOf(none)).Type);
        }

        using var wrong = new HttpRequestMessage(HttpMethod.Post, "/api/test/admin-write") { Content = JsonContent.Create(new { }) };
        wrong.Headers.Add("X-CSRF-TOKEN", "not-a-token");
        using (var w = await client.SendAsync(wrong)) Assert.Equal(HttpStatusCode.Forbidden, w.StatusCode);

        using var good = new HttpRequestMessage(HttpMethod.Post, "/api/test/admin-write") { Content = JsonContent.Create(new { }) };
        good.Headers.Add("X-CSRF-TOKEN", await CsrfAsync(client));
        using var g = await client.SendAsync(good);
        Assert.Equal(HttpStatusCode.OK, g.StatusCode);
    }

    [Fact] // TC-28: non-JSON body refused
    public async Task Non_json_body_is_refused()
    {
        await using var f = new ApiFactory();
        using var client = f.CreateApiClient();
        await SignInAsync(client, "ADMIN");
        using var req = new HttpRequestMessage(HttpMethod.Post, "/api/test/body") { Content = new StringContent("name=x", Encoding.UTF8, "application/x-www-form-urlencoded") };
        req.Headers.Add("X-CSRF-TOKEN", await CsrfAsync(client));

        using var res = await client.SendAsync(req);
        Assert.Equal(HttpStatusCode.UnsupportedMediaType, res.StatusCode);
    }

    [Fact] // TC-21
    public void Endpoint_without_roles_or_allow_anonymous_stops_start_up()
    {
        using var f = new ApiFactoryWithNoRolesEndpoint();
        var ex = Assert.ThrowsAny<Exception>(() => f.CreateClient());
        Assert.Contains("api/test-no-roles", ex.ToString(), StringComparison.OrdinalIgnoreCase);
    }
}
