using System.Net;
using System.Net.Http.Json;
using System.Text.Json;
using GeoAssets.Application.Domain;

namespace GeoAssets.ApiTests;

// T-07 (Refs #21): F-02 user management — TC-27, TC-30 … TC-34 (REQ-USR-03 … 05, BR-10, BR-17 … BR-19, BR-22).
public sealed class UsersApiTests
{
    private const string Pw = "Riyadh2026";

    private static async Task<(ApiFactory F, ApiSession Admin, int AdminId)> StartAsync()
    {
        var f = new ApiFactory();
        var id = await TestData.AddUserAsync(f, "admin", Pw, Role.Admin);
        return (f, await ApiSession.LoginAsync(f, "admin", Pw), id);
    }

    private static async Task<int> CreateAsync(ApiSession s, string username, string role = "VIEWER", string password = Pw, string fullName = "User Name")
    {
        using var res = await s.PostAsync("/api/users", new { fullName, username, password, role });
        Assert.Equal(HttpStatusCode.Created, res.StatusCode);
        return (await res.Content.ReadFromJsonAsync<JsonElement>()).GetProperty("id").GetInt32();
    }

    [Fact] // TC-30
    public async Task Create_user_rules()
    {
        var (f, admin, _) = await StartAsync();
        await using var _f = f; using var _a = admin;

        var id = await CreateAsync(admin, "Sara");
        var list = await admin.Client.GetFromJsonAsync<JsonElement>(new Uri("/api/users", UriKind.Relative));
        var sara = list.EnumerateArray().Single(u => u.GetProperty("id").GetInt32() == id);
        Assert.True(sara.GetProperty("isActive").GetBoolean());
        Assert.Equal("Sara", sara.GetProperty("username").GetString());

        using (var dup = await admin.PostAsync("/api/users", new { fullName = "X", username = "SARA", password = Pw, role = "VIEWER" }))
        {
            Assert.Equal(HttpStatusCode.BadRequest, dup.StatusCode);
            Assert.Contains("MSG-21", (await ApiSession.ErrorOf(dup)).Raw, StringComparison.Ordinal);
        }
        using (var missing = await admin.PostAsync("/api/users", new { fullName = " ", username = "omar", password = Pw, role = "VIEWER" }))
            Assert.Contains("\"field\":\"fullName\",\"code\":\"MSG-01\"", (await ApiSession.ErrorOf(missing)).Raw, StringComparison.Ordinal);
        using (var shortPw = await admin.PostAsync("/api/users", new { fullName = "Omar", username = "omar", password = "1234567", role = "VIEWER" }))
            Assert.Contains("MSG-22", (await ApiSession.ErrorOf(shortPw)).Raw, StringComparison.Ordinal);
        using (var longName = await admin.PostAsync("/api/users", new { fullName = new string('ن', 101), username = "omar", password = Pw, role = "VIEWER" }))
            Assert.Contains("MSG-02", (await ApiSession.ErrorOf(longName)).Raw, StringComparison.Ordinal);
        using (var ok100 = await admin.PostAsync("/api/users", new { fullName = new string('ن', 100), username = "omar", password = "12345678", role = "VIEWER" }))
            Assert.Equal(HttpStatusCode.Created, ok100.StatusCode);
    }

    [Fact] // TC-31
    public async Task Edit_user_rules()
    {
        var (f, admin, adminId) = await StartAsync();
        await using var _f = f; using var _a = admin;
        var sara = await CreateAsync(admin, "Sara");
        await CreateAsync(admin, "Omar");

        using (var promote = await admin.PatchAsync($"/api/users/{sara}", new { role = "ADMIN" })) Assert.Equal(HttpStatusCode.OK, promote.StatusCode);
        using (var pw = await admin.PatchAsync($"/api/users/{sara}", new { newPassword = "New-Pass-2026" })) Assert.Equal(HttpStatusCode.OK, pw.StatusCode);
        using (var oldLogin = await f.CreateApiClient().PostAsJsonAsync(new Uri("/api/auth/login", UriKind.Relative), new { username = "sara", password = Pw }))
            Assert.Equal(HttpStatusCode.Unauthorized, oldLogin.StatusCode);
        using (var s = await ApiSession.LoginAsync(f, "sara", "New-Pass-2026")) { }

        using (var own = await admin.PatchAsync($"/api/users/{adminId}", new { role = "VIEWER" }))
        {
            Assert.Equal(HttpStatusCode.Conflict, own.StatusCode);
            Assert.Equal("MSG-23", (await ApiSession.ErrorOf(own)).Code);
        }
        using (var taken = await admin.PatchAsync($"/api/users/{sara}", new { username = "OMAR" }))
            Assert.Contains("MSG-21", (await ApiSession.ErrorOf(taken)).Raw, StringComparison.Ordinal);
        using (var caseOnly = await admin.PatchAsync($"/api/users/{sara}", new { username = "SARA" })) Assert.Equal(HttpStatusCode.OK, caseOnly.StatusCode);
        using (var missing = await admin.PatchAsync("/api/users/99999", new { fullName = "X" })) Assert.Equal(HttpStatusCode.NotFound, missing.StatusCode);
    }

    [Fact] // TC-32 single part, TC-15 through the API
    public async Task Last_active_admin_cannot_be_demoted_or_deactivated()
    {
        var (f, admin, adminId) = await StartAsync();
        await using var _f = f; using var _a = admin;
        var b = await CreateAsync(admin, "admin2", "ADMIN");
        using var adminB = await ApiSession.LoginAsync(f, "admin2", Pw);

        using (var r = await admin.PostAsync($"/api/users/{b}/deactivate")) Assert.Equal(HttpStatusCode.OK, r.StatusCode);
        using (var reB = await admin.PostAsync($"/api/users/{b}/reactivate")) Assert.Equal(HttpStatusCode.OK, reB.StatusCode);
        using (var demoteB = await admin.PatchAsync($"/api/users/{b}", new { role = "VIEWER" })) Assert.Equal(HttpStatusCode.OK, demoteB.StatusCode);

        // B is now a Viewer: A is the last active Admin. Nobody can demote or deactivate A; A cannot do it to itself (MSG-23).
        using var adminB2 = await ApiSession.LoginAsync(f, "admin2", Pw);
        using (var r = await adminB2.PostAsync($"/api/users/{adminId}/deactivate")) Assert.Equal(HttpStatusCode.Forbidden, r.StatusCode);
    }

    [Fact] // TC-32 concurrent: A and B deactivate each other at the same time → exactly one active Admin remains
    public async Task Two_admins_deactivating_each_other_at_the_same_time_leave_exactly_one_active_admin()
    {
        for (var round = 0; round < 3; round++)
        {
            var (f, a, aId) = await StartAsync();
            await using var _f = f; using var _a = a;
            var bId = await CreateAsync(a, "admin2", "ADMIN");
            using var b = await ApiSession.LoginAsync(f, "admin2", Pw);

            var results = await Task.WhenAll(a.PostAsync($"/api/users/{bId}/deactivate"), b.PostAsync($"/api/users/{aId}/deactivate"));
            var codes = results.Select(r => r.StatusCode).ToList();
            foreach (var r in results) r.Dispose();

            Assert.Equal(1, codes.Count(c => c == HttpStatusCode.OK));
            Assert.All(codes.Where(c => c != HttpStatusCode.OK), c => Assert.Contains(c, new[] { HttpStatusCode.Unauthorized, HttpStatusCode.Conflict }));
            using var check = await ApiSession.LoginAsync(f, codes[0] == HttpStatusCode.OK ? "admin" : "admin2", Pw);
            var list = await check.Client.GetFromJsonAsync<JsonElement>(new Uri("/api/users", UriKind.Relative));
            Assert.Equal(1, list.EnumerateArray().Count(u => u.GetProperty("role").GetString() == "ADMIN" && u.GetProperty("isActive").GetBoolean()));
        }
    }

    [Fact] // TC-33
    public async Task Own_deactivation_refused_reactivation_works_and_no_delete_or_signup_route()
    {
        var (f, admin, adminId) = await StartAsync();
        await using var _f = f; using var _a = admin;
        var sara = await CreateAsync(admin, "Sara");

        using (var own = await admin.PostAsync($"/api/users/{adminId}/deactivate"))
            Assert.Equal("MSG-23", (await ApiSession.ErrorOf(own)).Code);
        using (await admin.PostAsync($"/api/users/{sara}/deactivate")) { }
        using (var inactive = await f.CreateApiClient().PostAsJsonAsync(new Uri("/api/auth/login", UriKind.Relative), new { username = "sara", password = Pw }))
            Assert.Equal("MSG-04", (await ApiSession.ErrorOf(inactive)).Code);
        using (await admin.PostAsync($"/api/users/{sara}/reactivate")) { }
        using (var s = await ApiSession.LoginAsync(f, "sara", Pw)) { }

        using (var del = await admin.DeleteAsync($"/api/users/{sara}")) Assert.Equal(HttpStatusCode.NotFound, del.StatusCode);
        using (var signup = await f.CreateApiClient().PostAsJsonAsync(new Uri("/api/auth/register", UriKind.Relative), new { })) Assert.Equal(HttpStatusCode.NotFound, signup.StatusCode);
    }

    [Fact] // TC-27 (DQ-06)
    public async Task User_deactivated_while_logged_in_gets_401_and_loses_all_sessions()
    {
        var (f, admin, _) = await StartAsync();
        await using var _f = f; using var _a = admin;
        var sara = await CreateAsync(admin, "Sara");
        using var s1 = await ApiSession.LoginAsync(f, "sara", Pw);
        using var s2 = await ApiSession.LoginAsync(f, "sara", Pw);

        using (await admin.PostAsync($"/api/users/{sara}/deactivate")) { }

        using (var r1 = await s1.GetAsync("/api/auth/me")) Assert.Equal(HttpStatusCode.Unauthorized, r1.StatusCode);
        using (var r2 = await s2.GetAsync("/api/config")) Assert.Equal(HttpStatusCode.Unauthorized, r2.StatusCode);
    }

    [Fact] // TC-34 (TQ-03)
    public async Task Demoted_admin_gets_403_at_next_admin_call()
    {
        var (f, admin, _) = await StartAsync();
        await using var _f = f; using var _a = admin;
        var b = await CreateAsync(admin, "admin2", "ADMIN");
        using var adminB = await ApiSession.LoginAsync(f, "admin2", Pw);
        using (var before = await adminB.GetAsync("/api/users")) Assert.Equal(HttpStatusCode.OK, before.StatusCode);

        using (await admin.PatchAsync($"/api/users/{b}", new { role = "VIEWER" })) { }

        using var after = await adminB.GetAsync("/api/users");
        Assert.Equal(HttpStatusCode.Forbidden, after.StatusCode);
    }

    [Fact]
    public async Task Viewer_cannot_use_the_users_api()
    {
        await using var f = new ApiFactory();
        await TestData.AddUserAsync(f, "viewer1", Pw, Role.Viewer);
        using var viewer = await ApiSession.LoginAsync(f, "viewer1", Pw);
        using var res = await viewer.GetAsync("/api/users");
        Assert.Equal(HttpStatusCode.Forbidden, res.StatusCode);
    }
}
