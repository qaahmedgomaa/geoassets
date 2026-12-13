namespace GeoAssets.Application.Domain;

/// <summary>Named counter; 'asset_number' gives asset numbers (BR-01).</summary>
public class Counter
{
    public const string AssetNumber = "asset_number";
    public string Name { get; set; } = "";
    public int Value { get; set; }
}
