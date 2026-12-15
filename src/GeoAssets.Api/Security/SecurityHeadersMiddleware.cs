using Microsoft.Extensions.Options;

namespace GeoAssets.Api.Security;

/// <summary>Security headers and the CSP (technical-spec 7; D-81: 'wasm-unsafe-eval' is the only exception).</summary>
public sealed class SecurityHeadersMiddleware
{
    private readonly RequestDelegate _next;
    private readonly string _csp;

    public SecurityHeadersMiddleware(RequestDelegate next, IOptions<MapSettings> map)
    {
        ArgumentNullException.ThrowIfNull(map);
        _next = next;
        _csp = BuildCsp(map.Value.TileHosts());
    }

    public static string BuildCsp(IReadOnlyList<string> tileHosts)
    {
        var hosts = string.Join(' ', tileHosts);
        return "default-src 'self'; " +
               "script-src 'self' 'wasm-unsafe-eval'; " +
               "style-src 'self'; " +
               $"img-src 'self' data: blob: {hosts}; " +
               $"connect-src 'self' {hosts}; " +
               "worker-src 'self' blob:; " +
               "font-src 'self'; " +
               "object-src 'none'; " +
               "base-uri 'self'; " +
               "form-action 'self'; " +
               "frame-ancestors 'none'";
    }

    public Task InvokeAsync(HttpContext context)
    {
        ArgumentNullException.ThrowIfNull(context);
        context.Response.OnStarting(() =>
        {
            var h = context.Response.Headers;
            h.XContentTypeOptions = "nosniff";
            h.XFrameOptions = "DENY";
            h["Referrer-Policy"] = "strict-origin"; // BUG-02: tile servers need the origin (OSMF tile policy 3.1); no paths
            h["Permissions-Policy"] = "geolocation=(self), camera=(), microphone=()"; // ADR-05
            h.ContentSecurityPolicy = _csp;
            // no-store on /api unless the endpoint chose its own caching (#27: images are private, max-age=3600, ADR-06)
            if (context.Request.Path.StartsWithSegments("/api", StringComparison.OrdinalIgnoreCase) && string.IsNullOrEmpty(h.CacheControl))
            {
                h.CacheControl = "no-store";
            }
            return Task.CompletedTask;
        });
        return _next(context);
    }
}
