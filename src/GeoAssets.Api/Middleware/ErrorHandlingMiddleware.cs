using GeoAssets.Api.Errors;
using GeoAssets.Application.Errors;

namespace GeoAssets.Api.Middleware;

/// <summary>Known errors → envelope; unknown → 500 MSG-28 with a request ID; no stack trace or SQL in responses (spec 8.1).</summary>
public sealed partial class ErrorHandlingMiddleware(RequestDelegate next, ILogger<ErrorHandlingMiddleware> logger)
{
    public async Task InvokeAsync(HttpContext context)
    {
        ArgumentNullException.ThrowIfNull(context);
        try
        {
            await next(context);
        }
        catch (AppException ex) when (!context.Response.HasStarted)
        {
            context.Response.Clear();
            var (status, error) = ex switch
            {
                ValidationException v => (StatusCodes.Status400BadRequest, (object)new { type = "validation", fields = v.Fields }),
                NotFoundException n => (StatusCodes.Status404NotFound, ErrorEnvelope.NotFound(n.Code)),
                _ => (StatusCodes.Status409Conflict, new { type = "rule", code = ex.Code }),
            };
            await ErrorEnvelope.WriteAsync(context, status, error);
        }
        catch (Exception ex) when (!context.Response.HasStarted && ex is not OperationCanceledException)
        {
            LogUnhandled(logger, ex, context.TraceIdentifier, context.Request.Method, context.Request.Path);
            context.Response.Clear();
            await ErrorEnvelope.WriteAsync(context, StatusCodes.Status500InternalServerError,
                new { type = "server", code = "MSG-28", requestId = context.TraceIdentifier });
        }
    }

    [LoggerMessage(Level = LogLevel.Error, Message = "Unhandled error {RequestId} {Method} {Path}")]
    private static partial void LogUnhandled(ILogger logger, Exception ex, string requestId, string method, PathString path);
}
