using System.Text.Json.Serialization;

namespace GeoAssets.Api.Contracts;

/// <summary>GET /api/map/assets (technical-spec 5.7): short names keep 10,000 markers small (NFR-06).</summary>
public sealed record MapDataDto(int Total, IReadOnlyList<MapItemDto> Items);

/// <summary>One marker: id, n = asset number, name, c = category id, s = status, lat, lng, img = the photo's version (D-84), left out when there is no photo.</summary>
public sealed record MapItemDto(
    int Id,
    [property: JsonPropertyName("n")] string AssetNumber,
    string Name,
    [property: JsonPropertyName("c")] int CategoryId,
    [property: JsonPropertyName("s")] string Status,
    [property: JsonPropertyName("lat")] double Latitude,
    [property: JsonPropertyName("lng")] double Longitude,
    [property: JsonPropertyName("img")] string? ImageVersion);
