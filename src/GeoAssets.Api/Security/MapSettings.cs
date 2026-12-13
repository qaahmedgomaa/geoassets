namespace GeoAssets.Api.Security;

/// <summary>Map settings (technical-spec 10; ADR-02). Validated at start-up: an unknown value stops the app.</summary>
public sealed class MapSettings
{
    public const string Section = "Map";
    public const string OsmTileUrl = "https://tile.openstreetmap.org/{level}/{col}/{row}.png";
    public const string OsmAttribution = "© OpenStreetMap contributors";

    public string Engine { get; set; } = "arcgis";      // decided by T-20 (D-81)
    public string Basemap { get; set; } = "osm";        // osm | custom | esri
    public string? TileUrl { get; set; }
    public string? Attribution { get; set; }

    /// <summary>Secret: developer user-secrets / server environment only, never in a package (D-61).</summary>
    public string? EsriApiKey { get; set; }

    /// <summary>Hosts the browser must reach for this basemap (used by the CSP).</summary>
    public IReadOnlyList<string> TileHosts() => Basemap switch
    {
        "osm" => ["https://tile.openstreetmap.org"],
        "custom" => [new Uri(TileUrl!).GetLeftPart(UriPartial.Authority)],
        // Esri basemap services (development with a key, production per TQ-13). Exact host list UNVERIFIED → T-22/TQ-13.
        "esri" => ["https://*.arcgis.com"],
        _ => throw new InvalidOperationException($"Unknown Map:Basemap '{Basemap}'"),
    };

    public void Validate()
    {
        if (Engine != "arcgis") throw new InvalidOperationException($"Map:Engine must be 'arcgis' (D-81), not '{Engine}'");
        switch (Basemap)
        {
            case "osm" or "esri":
                break;
            case "custom":
                if (!Uri.TryCreate(TileUrl?.Replace("{", "", StringComparison.Ordinal).Replace("}", "", StringComparison.Ordinal), UriKind.Absolute, out var u)
                    || u.Scheme != Uri.UriSchemeHttps)
                    throw new InvalidOperationException("Map:TileUrl must be an https URL template for Map:Basemap 'custom'");
                if (string.IsNullOrWhiteSpace(Attribution))
                    throw new InvalidOperationException("Map:Attribution is required for Map:Basemap 'custom'");
                break;
            default:
                throw new InvalidOperationException($"Unknown Map:Basemap '{Basemap}' (osm | custom | esri)");
        }
    }
}
