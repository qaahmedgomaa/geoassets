using GeoAssets.Application.Domain;
using GeoAssets.Application.Rules;
using Microsoft.EntityFrameworkCore;

namespace GeoAssets.Data.Repositories;

/// <summary>Search and filters as one LINQ query (technical-spec 5.6): always active only (BR-04); LIKE escaped.</summary>
public static class AssetQueries
{
    private const string Escape = "\\";

    public static IQueryable<Asset> ApplyFilter(this IQueryable<Asset> assets, AssetFilter filter)
    {
        ArgumentNullException.ThrowIfNull(filter);
        var q = assets.Where(a => !a.IsArchived);
        if (filter.Q is { } text)
        {
            var key = "%" + EscapeLike(TextRules.SearchKey(text)) + "%";
            var number = "%" + EscapeLike(text.ToUpperInvariant()) + "%";
            q = q.Where(a => EF.Functions.Like(a.NameKey, key, Escape) || EF.Functions.Like(a.AssetNumber, number, Escape));
        }
        if (filter.CategoryId is { } category) q = q.Where(a => a.CategoryId == category);
        if (filter.Status is { } status) q = q.Where(a => a.Status == status);
        if (filter.From is { } from) q = q.Where(a => a.RegistrationDate >= from);
        if (filter.To is { } to) q = q.Where(a => a.RegistrationDate <= to);
        return q;
    }

    public static string EscapeLike(string value)
    {
        ArgumentNullException.ThrowIfNull(value);
        return value.Replace(Escape, Escape + Escape, StringComparison.Ordinal)
            .Replace("%", Escape + "%", StringComparison.Ordinal)
            .Replace("_", Escape + "_", StringComparison.Ordinal);
    }
}
