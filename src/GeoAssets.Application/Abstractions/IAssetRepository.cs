using GeoAssets.Application.Domain;
using GeoAssets.Application.Rules;
using GeoAssets.Application.Services;

namespace GeoAssets.Application.Abstractions;

/// <summary>An active asset of the same category inside the nearby box (ADR-04 step 2).</summary>
public sealed record NearbyCandidate(int Id, string AssetNumber, string Name, double Latitude, double Longitude);

/// <summary>One marker on the map (technical-spec 5.7): compact, no notes or dates.</summary>
public sealed record MapPoint(int Id, string AssetNumber, string Name, int CategoryId, AssetStatus Status, double Latitude,
    double Longitude, Guid? ImageKey);

public interface IAssetRepository
{
    /// <summary>All active assets matching the filter, as map points (F-08; same filter as the list, BR-04).</summary>
    Task<IReadOnlyList<MapPoint>> ListMapAsync(AssetFilter filter, CancellationToken ct = default);

    /// <summary>Number of active assets matching the filter (BR-04).</summary>
    Task<int> CountAsync(AssetFilter filter, CancellationToken ct = default);

    /// <summary>One page of active assets matching the filter, newest registration first (DQ-02), with category.</summary>
    Task<IReadOnlyList<Asset>> ListPageAsync(AssetFilter filter, int skip, int take, CancellationToken ct = default);

    /// <summary>Active assets counted per category and status in one query (dashboard, BR-04).</summary>
    Task<IReadOnlyList<AssetCount>> CountActiveAsync(CancellationToken ct = default);

    /// <summary>Active assets of <paramref name="categoryId"/> inside <paramref name="box"/>, without <paramref name="excludeId"/> (BR-04, BR-08, BR-21).</summary>
    Task<IReadOnlyList<NearbyCandidate>> FindNearbyCandidatesAsync(int categoryId, NearbyBox box, int? excludeId, CancellationToken ct = default);

    /// <summary>Active asset with its category, read only; null when unknown or archived.</summary>
    Task<Asset?> GetActiveAsync(int id, CancellationToken ct = default);

    /// <summary>Active asset tracked for a change; null when unknown or archived (DQ-11 b).</summary>
    Task<Asset?> GetActiveForUpdateAsync(int id, CancellationToken ct = default);

    Task<bool> CategoryExistsAsync(int categoryId, CancellationToken ct = default);
    Task AddAsync(Asset asset, CancellationToken ct = default);
    Task SaveAsync(CancellationToken ct = default);
}

/// <summary>Number of active assets of one category with one status.</summary>
public sealed record AssetCount(int CategoryId, AssetStatus Status, int Count);
