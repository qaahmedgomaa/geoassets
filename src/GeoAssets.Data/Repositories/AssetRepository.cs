using GeoAssets.Application.Abstractions;
using GeoAssets.Application.Domain;
using GeoAssets.Application.Rules;
using GeoAssets.Application.Services;
using Microsoft.EntityFrameworkCore;

namespace GeoAssets.Data.Repositories;

public sealed class AssetRepository(GeoAssetsDbContext db) : IAssetRepository
{
    public async Task<IReadOnlyList<MapPoint>> ListMapAsync(AssetFilter filter, CancellationToken ct = default) =>
        await db.Assets.AsNoTracking().ApplyFilter(filter)
            .OrderBy(a => a.Id)
            .Select(a => new MapPoint(a.Id, a.AssetNumber, a.Name, a.CategoryId, a.Status, a.Latitude, a.Longitude, a.ImageKey != null))
            .ToListAsync(ct);

    public Task<int> CountAsync(AssetFilter filter, CancellationToken ct = default) =>
        db.Assets.AsNoTracking().ApplyFilter(filter).CountAsync(ct);

    public async Task<IReadOnlyList<Asset>> ListPageAsync(AssetFilter filter, int skip, int take, CancellationToken ct = default) =>
        await db.Assets.AsNoTracking().ApplyFilter(filter)
            .OrderByDescending(a => a.RegistrationDate).ThenByDescending(a => a.Id)
            .Skip(skip).Take(take)
            .Include(a => a.Category)
            .ToListAsync(ct);

    public async Task<IReadOnlyList<AssetCount>> CountActiveAsync(CancellationToken ct = default) =>
        await db.Assets.AsNoTracking()
            .Where(a => !a.IsArchived)
            .GroupBy(a => new { a.CategoryId, a.Status })
            .Select(g => new AssetCount(g.Key.CategoryId, g.Key.Status, g.Count()))
            .ToListAsync(ct);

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

    public Task<Asset?> GetActiveAsync(int id, CancellationToken ct = default) =>
        db.Assets.AsNoTracking().Include(a => a.Category).SingleOrDefaultAsync(a => a.Id == id && !a.IsArchived, ct);

    public Task<Asset?> GetActiveForUpdateAsync(int id, CancellationToken ct = default) =>
        db.Assets.SingleOrDefaultAsync(a => a.Id == id && !a.IsArchived, ct);

    public Task<bool> CategoryExistsAsync(int categoryId, CancellationToken ct = default) =>
        db.Categories.AnyAsync(c => c.Id == categoryId, ct);

    public async Task AddAsync(Asset asset, CancellationToken ct = default)
    {
        db.Assets.Add(asset);
        await db.SaveChangesAsync(ct);
    }

    public Task SaveAsync(CancellationToken ct = default) => db.SaveChangesAsync(ct);
}
