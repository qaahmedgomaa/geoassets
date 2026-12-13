using GeoAssets.Application.Domain;
using Microsoft.EntityFrameworkCore.Storage.ValueConversion;

namespace GeoAssets.Data;

/// <summary>Enum ↔ stored text (technical-spec 4.1); the same values are used in the check constraints.</summary>
internal static class EnumText
{
    public static readonly ValueConverter<Role, string> RoleConverter = new(
        v => v == Role.Admin ? "ADMIN" : "VIEWER",
        v => v == "ADMIN" ? Role.Admin : Role.Viewer);

    public static readonly ValueConverter<AssetStatus, string> StatusConverter = new(
        v => v == AssetStatus.Good ? "GOOD" : v == AssetStatus.NeedsMaintenance ? "NEEDS_MAINTENANCE" : "OUT_OF_SERVICE",
        v => v == "GOOD" ? AssetStatus.Good : v == "NEEDS_MAINTENANCE" ? AssetStatus.NeedsMaintenance : AssetStatus.OutOfService);

    public static readonly ValueConverter<ImageType, string> ImageTypeConverter = new(
        v => v == ImageType.Jpeg ? "jpeg" : "png",
        v => v == "jpeg" ? ImageType.Jpeg : ImageType.Png);
}
