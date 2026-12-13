namespace GeoAssets.Api.Contracts;

public sealed record LoginRequest(string? Username, string? Password);

public sealed record UserDto(int Id, string FullName, string Username, string Role);

public sealed record SessionResponse(UserDto User, string CsrfToken);

public sealed record MapConfigDto(string Engine, string Basemap, string? ApiKey, string? TileUrl, string? Attribution);

public sealed record ConfigResponse(MapConfigDto Map, int PageSize, int SessionIdleMinutes);
