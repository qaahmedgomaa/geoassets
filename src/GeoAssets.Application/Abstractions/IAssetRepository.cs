using GeoAssets.Application.Services;

namespace GeoAssets.Application.Abstractions;

/// <summary>An active asset of the same category inside the nearby box (ADR-04 step 2).</summary>
public sealed record NearbyCandidate(int Id, string AssetNumber, string Name, double Latitude, double Longitude);

public interface IAssetRepository
{
    /// <summary>Active assets of <paramref name="categoryId"/> inside <paramref name="box"/>, without <paramref name="excludeId"/> (BR-04, BR-08, BR-21).</summary>
    Task<IReadOnlyList<NearbyCandidate>> FindNearbyCandidatesAsync(int categoryId, NearbyBox box, int? excludeId, CancellationToken ct = default);
}
