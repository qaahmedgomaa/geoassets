using System.Globalization;
using GeoAssets.Application.Domain;
using GeoAssets.Application.Errors;

namespace GeoAssets.Application.Rules;

/// <summary>
/// Search and filters shared by the list (F-07), the map (F-08) — technical-spec 5.6. Dates are API dates
/// YYYY-MM-DD (Riyadh calendar days, inclusive); the screen converts DD/MM/YYYY (web/src/lib/dates.ts).
/// </summary>
public sealed record AssetFilter(string? Q, int? CategoryId, AssetStatus? Status, DateOnly? From, DateOnly? To)
{
    public const int QMax = 100;

    public static AssetFilter Parse(string? q, string? categoryId, string? status, string? from, string? to)
    {
        var errors = new List<FieldError>();
        var text = TextRules.Clean(q);
        if (text is not null && !TextRules.FitsMax(text, QMax))
            errors.Add(new FieldError("q", "MSG-02", new Dictionary<string, object> { ["n"] = QMax }));

        int? category = null;
        if (!string.IsNullOrWhiteSpace(categoryId))
        {
            if (int.TryParse(categoryId, NumberStyles.None, CultureInfo.InvariantCulture, out var id) && id > 0) category = id;
            else errors.Add(new FieldError("categoryId", "MSG-01"));
        }

        AssetStatus? state = null;
        if (!string.IsNullOrWhiteSpace(status))
        {
            state = status switch
            {
                "GOOD" => AssetStatus.Good,
                "NEEDS_MAINTENANCE" => AssetStatus.NeedsMaintenance,
                "OUT_OF_SERVICE" => AssetStatus.OutOfService,
                _ => null,
            };
            if (state is null) errors.Add(new FieldError("status", "MSG-01"));
        }

        var f = Date(from, "from", errors);
        var t = Date(to, "to", errors);
        if (f is not null && t is not null && f > t) errors.Add(new FieldError("from", "MSG-15"));   // REQ-AST-09 AC4

        if (errors.Count > 0) throw new ValidationException(errors);
        return new AssetFilter(text, category, state, f, t);
    }

    private static DateOnly? Date(string? value, string field, List<FieldError> errors)
    {
        if (string.IsNullOrWhiteSpace(value)) return null;
        if (DateOnly.TryParseExact(value, "yyyy-MM-dd", CultureInfo.InvariantCulture, DateTimeStyles.None, out var d)) return d;
        errors.Add(new FieldError(field, "MSG-39"));
        return null;
    }
}
