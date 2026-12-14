using System.Net;

namespace GeoAssets.ApiTests;

// TC-29 (T-03, Refs #17): security headers present; CSP built from the map settings (D-81: only 'wasm-unsafe-eval').
public sealed class SecurityHeaderTests
{
    [Theory]
    [InlineData("/api/health")]
    [InlineData("/login")]
    public async Task Security_headers_are_present(string path)
    {
        await using var factory = new ApiFactory();
        using var client = factory.CreateClient();
        using var res = await client.GetAsync(new Uri(path, UriKind.Relative));

        Assert.Equal("nosniff", Header(res, "X-Content-Type-Options"));
        Assert.Equal("DENY", Header(res, "X-Frame-Options"));
        // BUG-02 (#61): the origin must reach the tile server (OSMF tile policy 3.1); paths never leave the site.
        Assert.Equal("strict-origin", Header(res, "Referrer-Policy"));
        Assert.Contains("camera=()", Header(res, "Permissions-Policy"), StringComparison.Ordinal);
        Assert.False(string.IsNullOrEmpty(Header(res, "Content-Security-Policy")));
    }

    [Fact]
    public async Task Csp_for_osm_allows_only_the_osm_tile_host_and_wasm()
    {
        await using var factory = new ApiFactoryWith(("Map:Basemap", "osm"));
        var csp = await CspAsync(factory);

        Assert.Contains("default-src 'self'", csp, StringComparison.Ordinal);
        Assert.Contains("script-src 'self' 'wasm-unsafe-eval';", csp, StringComparison.Ordinal);
        Assert.Contains("style-src 'self';", csp, StringComparison.Ordinal);
        Assert.Contains("img-src 'self' data: blob: https://tile.openstreetmap.org;", csp, StringComparison.Ordinal);
        Assert.Contains("connect-src 'self' https://tile.openstreetmap.org;", csp, StringComparison.Ordinal);
        Assert.Contains("worker-src 'self' blob:", csp, StringComparison.Ordinal);
        Assert.Contains("object-src 'none'", csp, StringComparison.Ordinal);
        Assert.Contains("frame-ancestors 'none'", csp, StringComparison.Ordinal);
        Assert.DoesNotContain("'unsafe-inline'", csp, StringComparison.Ordinal);
        Assert.DoesNotContain("'unsafe-eval'", csp, StringComparison.Ordinal);
    }

    [Fact]
    public async Task Csp_for_custom_tiles_uses_the_configured_host()
    {
        await using var factory = new ApiFactoryWith(("Map:Basemap", "custom"),
            ("Map:TileUrl", "https://gis.example.org/tiles/{level}/{row}/{col}"), ("Map:Attribution", "Org GIS"));
        var csp = await CspAsync(factory);

        Assert.Contains("img-src 'self' data: blob: https://gis.example.org;", csp, StringComparison.Ordinal);
        Assert.DoesNotContain("openstreetmap", csp, StringComparison.Ordinal);
    }

    [Fact]
    public async Task Csp_for_esri_allows_the_esri_hosts()
    {
        await using var factory = new ApiFactoryWith(("Map:Basemap", "esri"));
        var csp = await CspAsync(factory);

        Assert.Contains("https://*.arcgis.com", csp, StringComparison.Ordinal);
        Assert.DoesNotContain("'unsafe-inline'", csp, StringComparison.Ordinal);
    }

    private static async Task<string> CspAsync(ApiFactory factory)
    {
        using var client = factory.CreateClient();
        using var res = await client.GetAsync(new Uri("/api/health", UriKind.Relative));
        Assert.Equal(HttpStatusCode.OK, res.StatusCode);
        return Header(res, "Content-Security-Policy");
    }

    private static string Header(HttpResponseMessage res, string name) =>
        res.Headers.TryGetValues(name, out var v) ? string.Join(",", v)
        : res.Content.Headers.TryGetValues(name, out var c) ? string.Join(",", c) : "";
}
