using System.Globalization;

namespace GeoAssets.Application.Rules;

/// <summary>Asset number format: "GA-" + 6 digits (BR-01, P-01).</summary>
public static class AssetNumber
{
    public static string Format(int value)
    {
        ArgumentOutOfRangeException.ThrowIfLessThan(value, 1);
        return "GA-" + value.ToString("D6", CultureInfo.InvariantCulture);
    }
}
