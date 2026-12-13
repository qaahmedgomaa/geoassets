using System.Text.Json;

namespace GeoAssets.Api.Errors;

/// <summary>Writes { "error": { … } } (technical-spec 5.1).</summary>
public static class ErrorEnvelope
{
    private static readonly JsonSerializerOptions Json = new(JsonSerializerDefaults.Web);

    public static Task WriteAsync(HttpContext context, int status, object error)
    {
        ArgumentNullException.ThrowIfNull(context);
        context.Response.StatusCode = status;
        context.Response.ContentType = "application/json; charset=utf-8";
        context.Response.Headers.CacheControl = "no-store";
        return context.Response.WriteAsync(JsonSerializer.Serialize(new { error }, Json));
    }

    public static object NotFound(string? code = null) => code is null ? new { type = "not_found" } : new { type = "not_found", code };

    public static object Csrf() => new { type = "csrf", code = "MSG-28" };
}
