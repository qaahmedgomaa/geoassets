using Microsoft.AspNetCore.Authorization;

namespace GeoAssets.Api.Security;

/// <summary>
/// Start-up check (ADR-05, TC-21): every API endpoint declares its roles or [AllowAnonymous]; otherwise the app does not start.
/// </summary>
public static class EndpointRoleCheck
{
    public static void Verify(IEnumerable<Endpoint> endpoints)
    {
        ArgumentNullException.ThrowIfNull(endpoints);
        var missing = endpoints.OfType<RouteEndpoint>()
            .Where(e => e.Metadata.GetMetadata<IAllowAnonymous>() is null
                        && !e.Metadata.GetOrderedMetadata<IAuthorizeData>().Any(a => !string.IsNullOrWhiteSpace(a.Roles)))
            .Select(e => e.RoutePattern.RawText ?? e.DisplayName ?? "?")
            .ToList();
        if (missing.Count > 0)
        {
            throw new InvalidOperationException(
                "Start-up stopped: endpoints without [Authorize(Roles = ...)] or [AllowAnonymous]: " + string.Join(", ", missing));
        }
    }
}
