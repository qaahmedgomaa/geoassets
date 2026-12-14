namespace GeoAssets.Api.Contracts;

public sealed record DashboardCategoryDto(int Id, string NameAr, string NameEn, int Count);

/// <summary>GET /api/dashboard (technical-spec 5.8). byStatus keys: GOOD, NEEDS_MAINTENANCE, OUT_OF_SERVICE.</summary>
public sealed record DashboardDto(int Total, IReadOnlyDictionary<string, int> ByStatus, IReadOnlyList<DashboardCategoryDto> ByCategory);
