using GeoAssets.Application.Domain;

namespace GeoAssets.Application.Rules;

/// <summary>API / stored text of an asset status (BR-02).</summary>
public static class StatusText
{
    public static string Of(AssetStatus s) => s switch
    {
        AssetStatus.Good => "GOOD",
        AssetStatus.NeedsMaintenance => "NEEDS_MAINTENANCE",
        _ => "OUT_OF_SERVICE",
    };

    public static AssetStatus? Parse(string? text) => text switch
    {
        "GOOD" => AssetStatus.Good,
        "NEEDS_MAINTENANCE" => AssetStatus.NeedsMaintenance,
        "OUT_OF_SERVICE" => AssetStatus.OutOfService,
        _ => null,
    };
}
