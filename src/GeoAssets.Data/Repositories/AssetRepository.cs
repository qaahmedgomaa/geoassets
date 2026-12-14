using GeoAssets.Application.Abstractions;
using GeoAssets.Application.Services;
using Microsoft.EntityFrameworkCore;

namespace GeoAssets.Data.Repositories;

public sealed class AssetRepository(GeoAssetsDbContext db) : IAssetRepository
{
    // Uses ix_assets_nearby (category_id, latitude, longitude) WHERE is_archived = 0 on SQLite (ADR-04, spec 4.2).
    public async Task<IReadOnlyList<NearbyCandidate>> FindNearbyCandidatesAsync(int categoryId, NearbyBox box, int? excludeId, CancellationToken ct = default)
    {
        ArgumentNullException.ThrowIfNull(box);
        return await db.Assets.AsNoTracking()
            .Where(a => a.CategoryId == categoryId && !a.IsArchived
                && a.Latitude >= box.MinLat && a.Latitude <= box.MaxLat
                && a.Longitude >= box.MinLon && a.Longitude <= box.MaxLon
                && a.Id != excludeId)
            .Select(a => new NearbyCandidate(a.Id, a.AssetNumber, a.Name, a.Latitude, a.Longitude))
            .ToListAsync(ct);
    }
}
