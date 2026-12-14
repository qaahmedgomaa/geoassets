using GeoAssets.Application.Services;

namespace GeoAssets.Application.Errors;

/// <summary>409 nearby (BR-07 … BR-09): same-category assets within 10 m and no <c>confirmNearby</c>. Nothing saved.</summary>
public sealed class NearbyException(IReadOnlyList<NearbyHit> hits) : AppException("MSG-09")
{
    public IReadOnlyList<NearbyHit> Hits { get; } = hits;
}
