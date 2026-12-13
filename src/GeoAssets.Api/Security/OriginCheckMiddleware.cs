using GeoAssets.Api.Errors;

namespace GeoAssets.Api.Security;

/// <summary>
/// Origin check on unsafe /api requests, including login (technical-spec 7, ADR-05): a foreign Origin or a cross-site
/// fetch → 403 csrf. Same-origin requests continue to the antiforgery check (T-05). No CORS is configured.
/// </summary>
public sealed partial class OriginCheckMiddleware(RequestDelegate next, ILogger<OriginCheckMiddleware> logger)
{
    public async Task InvokeAsync(HttpContext context)
    {
        ArgumentNullException.ThrowIfNull(context);
        var req = context.Request;
        if (req.Path.StartsWithSegments("/api", StringComparison.OrdinalIgnoreCase) && IsUnsafe(req.Method))
        {
            var origin = req.Headers.Origin.ToString();
            var site = req.Headers["Sec-Fetch-Site"].ToString();
            var own = $"{req.Scheme}://{req.Host}";
            var foreignOrigin = origin.Length > 0 && !string.Equals(origin, own, StringComparison.OrdinalIgnoreCase);
            var crossSite = site is "cross-site" or "same-site";
            if (foreignOrigin || crossSite)
            {
                LogRefused(logger, req.Method, req.Path, origin, site);
                await ErrorEnvelope.WriteAsync(context, StatusCodes.Status403Forbidden, ErrorEnvelope.Csrf());
                return;
            }
        }
        await next(context);
    }

    private static bool IsUnsafe(string method) =>
        HttpMethods.IsPost(method) || HttpMethods.IsPut(method) || HttpMethods.IsPatch(method) || HttpMethods.IsDelete(method);

    [LoggerMessage(EventId = 4031, Level = LogLevel.Warning, Message = "Security: refused {Method} {Path} — Origin '{Origin}', Sec-Fetch-Site '{Site}'")]
    private static partial void LogRefused(ILogger logger, string method, PathString path, string origin, string site);
}
