namespace GeoAssets.Application.Errors;

/// <summary>Known errors thrown by services; the API maps them to the error envelope (technical-spec 5.1).</summary>
public abstract class AppException(string? code) : Exception(code)
{
    /// <summary>Message ID such as MSG-24 (ADR-07: IDs, never text).</summary>
    public string? Code { get; } = code;
}

/// <summary>One field rule failed (400 validation).</summary>
public sealed record FieldError(string Field, string Code, IReadOnlyDictionary<string, object>? Params = null);

/// <summary>400 — field rules failed.</summary>
public sealed class ValidationException(IReadOnlyList<FieldError> fields) : AppException(null)
{
    public IReadOnlyList<FieldError> Fields { get; } = fields;
}

/// <summary>409 — a business rule refused the action (e.g. BR-11 MSG-19, BR-18 MSG-24).</summary>
public sealed class RuleException(string code) : AppException(code);

/// <summary>404 — unknown or archived item.</summary>
public sealed class NotFoundException(string? code = null) : AppException(code);
