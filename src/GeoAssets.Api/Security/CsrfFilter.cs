using GeoAssets.Api.Errors;
using Microsoft.AspNetCore.Antiforgery;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Mvc.Filters;
using Microsoft.AspNetCore.Mvc.ViewFeatures;

namespace GeoAssets.Api.Security;

/// <summary>
/// Antiforgery check on every POST / PUT / PATCH / DELETE (ADR-05): X-CSRF-TOKEN must match; missing or wrong → 403 csrf.
/// Runs after authentication and the role check (spec 5.1 check order). [IgnoreAntiforgeryToken] skips it (login only).
/// </summary>
public sealed class CsrfFilter(IAntiforgery antiforgery) : IAsyncAuthorizationFilter
{
    public async Task OnAuthorizationAsync(AuthorizationFilterContext context)
    {
        ArgumentNullException.ThrowIfNull(context);
        var method = context.HttpContext.Request.Method;
        if (!(HttpMethods.IsPost(method) || HttpMethods.IsPut(method) || HttpMethods.IsPatch(method) || HttpMethods.IsDelete(method)))
            return;
        var policy = context.Filters.OfType<IAntiforgeryPolicy>().LastOrDefault();
        if (policy is IgnoreAntiforgeryTokenAttribute)
            return;
        try
        {
            await antiforgery.ValidateRequestAsync(context.HttpContext);
        }
        catch (AntiforgeryValidationException)
        {
            context.Result = new ObjectResult(new { error = ErrorEnvelope.Csrf() }) { StatusCode = StatusCodes.Status403Forbidden };
        }
    }
}
