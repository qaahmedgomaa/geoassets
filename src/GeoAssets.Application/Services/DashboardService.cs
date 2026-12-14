using GeoAssets.Application.Abstractions;
using GeoAssets.Application.Domain;

namespace GeoAssets.Application.Services;

/// <summary>Dashboard figures of one moment (F-09).</summary>
public sealed record DashboardData(int Total, IReadOnlyDictionary<AssetStatus, int> ByStatus, IReadOnlyList<(Category Category, int Count)> ByCategory);

/// <summary>
/// F-09 dashboard: active assets only (BR-04); every status and every category present, 0 when none
/// (REQ-DSH-01 … 03). Computed on each request, so it is right at once after add / delete (no cache).
/// </summary>
public sealed class DashboardService(IAssetRepository assets, ICategoryRepository categories)
{
    public async Task<DashboardData> GetAsync(CancellationToken ct = default)
    {
        var counts = await assets.CountActiveAsync(ct);
        var allCategories = await categories.ListAsync(ct);

        var byStatus = Enum.GetValues<AssetStatus>()
            .ToDictionary(s => s, s => counts.Where(c => c.Status == s).Sum(c => c.Count));
        var byCategory = allCategories
            .Select(c => (c, counts.Where(x => x.CategoryId == c.Id).Sum(x => x.Count)))
            .ToList();
        return new DashboardData(counts.Sum(c => c.Count), byStatus, byCategory);
    }
}
