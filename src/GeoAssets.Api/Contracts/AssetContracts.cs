namespace GeoAssets.Api.Contracts;

public sealed record CreateAssetRequest(
    string? Name, int? CategoryId, string? Status, double? Latitude, double? Longitude, string? Notes,
    string? ImageUploadId, bool? ConfirmNearby);

public sealed record UpdateAssetRequest(
    string? Name, int? CategoryId, string? Status, double? Latitude, double? Longitude, string? Notes,
    string? ImageUploadId, bool? ConfirmNearby, bool? RemoveImage);

public sealed record AssetDetailsDto(
    int Id, string AssetNumber, string Name, CategoryDto Category, string Status, double Latitude, double Longitude,
    string? Notes, bool HasImage, string RegistrationDate, DateTime UpdatedAt);
