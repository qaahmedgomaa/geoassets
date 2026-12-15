namespace GeoAssets.Api.Contracts;

public sealed record CreateAssetRequest(
    string? Name, int? CategoryId, string? Status, double? Latitude, double? Longitude, string? Notes,
    string? ImageUploadId, bool? ConfirmNearby);

public sealed record UpdateAssetRequest(
    string? Name, int? CategoryId, string? Status, double? Latitude, double? Longitude, string? Notes,
    string? ImageUploadId, bool? ConfirmNearby, bool? RemoveImage);

public sealed record AssetDetailsDto(
    int Id, string AssetNumber, string Name, CategoryDto Category, string Status, double Latitude, double Longitude,
    string? Notes, bool HasImage, string? ImageVersion, string RegistrationDate, DateTime UpdatedAt);

/// <summary>One row of GET /api/assets (technical-spec 5.6).</summary>
public sealed record AssetListItemDto(int Id, string AssetNumber, string Name, CategoryDto Category, string Status, string RegistrationDate);

public sealed record AssetListDto(IReadOnlyList<AssetListItemDto> Items, int Page, int PageSize, int Total, int TotalPages);
