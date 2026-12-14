using GeoAssets.Application.Domain;
using GeoAssets.Application.Services;

namespace GeoAssets.Application.Abstractions;

/// <summary>An active asset of the same category inside the nearby box (ADR-04 step 2).</summary>
public sealed record NearbyCandidate(int Id, string AssetNumber, string Name, double Latitude, double Longitude);

public interface IAssetRepository
{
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
