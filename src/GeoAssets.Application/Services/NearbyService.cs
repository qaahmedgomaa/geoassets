using GeoAssets.Application.Abstractions;
using GeoAssets.Application.Domain;
using GeoAssets.Application.Rules;

namespace GeoAssets.Application.Services;

/// <summary>Box for the nearby query: ±0.0001° latitude (≈ 11 m), ±0.0001° / cos(latitude) longitude (ADR-04 step 2).</summary>
public sealed record NearbyBox(double MinLat, double MaxLat, double MinLon, double MaxLon)
{
    public const double DeltaDeg = 0.0001;

    public static NearbyBox Around(double latitude, double longitude)
    {
        var dLon = DeltaDeg / Math.Cos(latitude * Math.PI / 180);
        return new NearbyBox(latitude - DeltaDeg, latitude + DeltaDeg, longitude - dLon, longitude + dLon);
    }

    public bool Contains(double latitude, double longitude) =>
        latitude >= MinLat && latitude <= MaxLat && longitude >= MinLon && longitude <= MaxLon;
}

/// <summary>A nearby asset for MSG-09 / DLG-01; distance rounded to 0.1 m (ADR-04 step 4).</summary>
public sealed record NearbyHit(int Id, string AssetNumber, string Name, double DistanceM);

/// <summary>F-06 nearby warning (BR-07, BR-08, BR-21, BR-04; ADR-04). Warning only: the caller decides (BR-09).</summary>
public sealed class NearbyService(IAssetRepository assets)
{
    public const double LimitM = 10.0;          // BR-07: 10 metres or less
    private const double ToleranceM = 1e-6;     // floating-point noise at exactly 10.0 m

    /// <summary>BR-21: on add always; on edit only when the location (6 decimals) or the category changes.</summary>
    public static bool NeedsCheck(Asset? existing, int categoryId, double latitude, double longitude) =>
        existing is null
        || existing.CategoryId != categoryId
        || Math.Round(existing.Latitude, 6) != Math.Round(latitude, 6)
        || Math.Round(existing.Longitude, 6) != Math.Round(longitude, 6);

    public async Task<IReadOnlyList<NearbyHit>> FindAsync(int categoryId, double latitude, double longitude, int? excludeId, CancellationToken ct = default)
    {
        var candidates = await assets.FindNearbyCandidatesAsync(categoryId, NearbyBox.Around(latitude, longitude), excludeId, ct);
        return candidates
            .Select(c => (c, d: Haversine.Meters(latitude, longitude, c.Latitude, c.Longitude)))
            .Where(x => x.d <= LimitM + ToleranceM)
            .OrderBy(x => x.d)
            .Select(x => new NearbyHit(x.c.Id, x.c.AssetNumber, x.c.Name, Math.Round(x.d, 1)))
            .ToList();
    }
}
