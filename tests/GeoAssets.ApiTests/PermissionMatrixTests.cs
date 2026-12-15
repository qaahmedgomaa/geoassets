using System.Net;
using System.Net.Http.Json;
using System.Text.Json;
using GeoAssets.Application.Domain;
using Microsoft.AspNetCore.Routing;
using Microsoft.Extensions.DependencyInjection;

namespace GeoAssets.ApiTests;

// TC-20 (T-26, Refs #40): permission matrix — every registered API route × anonymous / deactivated / Viewer / Admin
// (NFR-07, NFR-08, BR-12, BR-05, DR-17; technical-spec 5.1 check order: session → 401, role → 403). The table below is
// written from technical-spec 5.2 … 5.8; the first test fails if the app has a route the table does not list, or the
// table lists a route the app does not have, so a new endpoint cannot skip this check.
public sealed class PermissionMatrixTests : IAsyncLifetime
{
    private enum Min { Anonymous, LoggedIn, Viewer, Admin }

    private static readonly (string Method, string Route, Min Min)[] Matrix =
    [
        // 5.2 F-01 sign-in and session
        ("POST", "api/auth/login", Min.Anonymous),
        ("POST", "api/auth/logout", Min.LoggedIn),
        ("GET", "api/auth/me", Min.LoggedIn),
        ("GET", "api/config", Min.LoggedIn),
        ("GET", "api/health", Min.Anonymous),
        // 5.3 F-02 users — Admin only
        ("GET", "api/users", Min.Admin),
        ("POST", "api/users", Min.Admin),
        ("PATCH", "api/users/{id:int}", Min.Admin),
        ("POST", "api/users/{id:int}/deactivate", Min.Admin),
        ("POST", "api/users/{id:int}/reactivate", Min.Admin),
        // 5.4 F-03 categories
        ("GET", "api/categories", Min.Viewer),
        ("POST", "api/categories", Min.Admin),
        ("PUT", "api/categories/{id:int}", Min.Admin),
        ("DELETE", "api/categories/{id:int}", Min.Admin),
        // 5.5 F-04 / F-05 assets and photo
        ("POST", "api/uploads/images", Min.Admin),
        ("POST", "api/assets", Min.Admin),
        ("PUT", "api/assets/{id:int}", Min.Admin),
        ("DELETE", "api/assets/{id:int}", Min.Admin),
        // 5.6 F-07 list, details, images
        ("GET", "api/assets", Min.Viewer),
        ("GET", "api/assets/{id:int}", Min.Viewer),
        ("GET", "api/assets/{id:int}/image", Min.Viewer),
        ("GET", "api/assets/{id:int}/thumbnail", Min.Viewer),
        // 5.7 F-08 map, 5.8 F-09 dashboard
        ("GET", "api/map/assets", Min.Viewer),
        ("GET", "api/dashboard", Min.Viewer),
        // spec 1.5: any other /api path → 404 envelope (any method, anonymous), never the SPA page
        ("*", "api/{**path}", Min.Anonymous),
    ];

    private const string Pw = "Riyadh2026";
    private readonly ApiFactory _f = new();
    private ApiSession _admin = null!, _viewer = null!, _gone = null!;
    private int _targetUser, _targetCategory, _targetAsset;

    public async Task InitializeAsync()
    {
        await TestData.AddUserAsync(_f, "admin", Pw, Role.Admin);
        await TestData.AddUserAsync(_f, "viewer", Pw, Role.Viewer);
        var goneId = await TestData.AddUserAsync(_f, "gone", Pw, Role.Admin);       // deactivated below: even an Admin
        _targetUser = await TestData.AddUserAsync(_f, "target", Pw, Role.Viewer);   // the Admin's user writes hit this one
        _admin = await ApiSession.LoginAsync(_f, "admin", Pw);
        _viewer = await ApiSession.LoginAsync(_f, "viewer", Pw);
        _gone = await ApiSession.LoginAsync(_f, "gone", Pw);
        using (var r = await _admin.PostAsync($"/api/users/{goneId}/deactivate"))
            Assert.Equal(HttpStatusCode.OK, r.StatusCode);

        using var c = await _admin.PostAsync("/api/categories", new { nameAr = "هدف", nameEn = "Target" });
        _targetCategory = (await c.Content.ReadFromJsonAsync<JsonElement>()).GetProperty("id").GetInt32();
        _targetAsset = await TestData.AddAssetAsync(_f, _targetCategory, "Target asset", new DateOnly(2026, 11, 1), AssetStatus.Good);
    }

    public async Task DisposeAsync()
    {
        _admin.Dispose();
        _viewer.Dispose();
        _gone.Dispose();
        await _f.DisposeAsync();
    }

    [Fact] // TC-20: the table covers 100 % of the API routes, and nothing else
    public void Every_api_route_is_in_the_matrix()
    {
        using var _ = _f.CreateClient();                                               // builds the host
        var routes = _f.Services.GetRequiredService<EndpointDataSource>().Endpoints
            .OfType<RouteEndpoint>()
            .Where(e => e.RoutePattern.RawText is { } t && t.TrimStart('/').StartsWith("api/", StringComparison.Ordinal)
                        && !t.TrimStart('/').StartsWith("api/test", StringComparison.Ordinal))   // test-only controllers
            .SelectMany(e => (e.Metadata.GetMetadata<HttpMethodMetadata>()?.HttpMethods ?? ["*"])
                .Select(m => $"{m} {e.RoutePattern.RawText!.TrimStart('/')}"))
            .ToHashSet();
        var table = Matrix.Select(r => $"{r.Method} {r.Route}").ToHashSet();

        Assert.Empty(routes.Except(table));      // a route the table does not cover
        Assert.Empty(table.Except(routes));      // a table row with no route (renamed or removed)
    }

    [Fact] // TC-20: 401 without a valid session (anonymous, deactivated), 403 MSG-17 below the role, allowed otherwise
    public async Task Every_route_enforces_its_roles()
    {
        using var anonymous = _f.CreateApiClient();
        var failures = new List<string>();

        // Logout ends the caller's session: it runs last.
        foreach (var (method, route, min) in Matrix.OrderBy(r => r.Route == "api/auth/logout"))
        {
            var fallback = route == "api/{**path}";
            var path = fallback ? "/api/no-such-route"
                : "/" + route.Replace("{id:int}", Id(route).ToString(System.Globalization.CultureInfo.InvariantCulture), StringComparison.Ordinal);
            var http = new HttpMethod(fallback ? "GET" : method);
            var body = method == "GET" ? null : new { };

            // Order: callers without rights first; the Admin last (its writes may archive or deactivate the targets).
            using (var r = await anonymous.SendAsync(new HttpRequestMessage(http, path) { Content = body is null ? null : JsonContent.Create(body) }))
                Check("anonymous", r, min == Min.Anonymous ? null : HttpStatusCode.Unauthorized);
            using (var r = await _gone.SendAsync(http, path, body))
                Check("deactivated", r, min == Min.Anonymous ? null : HttpStatusCode.Unauthorized);
            using (var r = await _viewer.SendAsync(http, path, body))
                Check("viewer", r, min == Min.Admin ? HttpStatusCode.Forbidden : null);
            using (var r = await _admin.SendAsync(http, path, body))
                Check("admin", r, null);

            void Check(string who, HttpResponseMessage r, HttpStatusCode? expected)
            {
                if (fallback) expected = HttpStatusCode.NotFound;                       // the same for every caller
                var ok = expected switch
                {
                    null => r.StatusCode is not (HttpStatusCode.Unauthorized or HttpStatusCode.Forbidden),
                    _ => r.StatusCode == expected,
                };
                if (expected == HttpStatusCode.Forbidden && ok)
                {
                    var json = r.Content.ReadFromJsonAsync<JsonElement>().GetAwaiter().GetResult();
                    ok = json.GetProperty("error").GetProperty("type").GetString() == "forbidden";   // role, not CSRF
                }
                if (!ok) failures.Add($"{method} {route} as {who}: got {(int)r.StatusCode}, expected {(expected is { } e ? ((int)e).ToString(System.Globalization.CultureInfo.InvariantCulture) : "allowed")}");
            }
        }
        Assert.Empty(failures);
    }

    private int Id(string route) =>
        route.StartsWith("api/users", StringComparison.Ordinal) ? _targetUser
        : route.StartsWith("api/categories", StringComparison.Ordinal) ? _targetCategory
        : _targetAsset;
}
