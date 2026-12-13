namespace GeoAssets.Api.Contracts;

public sealed record LoginRequest(string? Username, string? Password);

public sealed record UserDto(int Id, string FullName, string Username, string Role);

public sealed record SessionResponse(UserDto User, string CsrfToken);

public sealed record MapConfigDto(string Engine, string Basemap, string? ApiKey, string? TileUrl, string? Attribution);

public sealed record ConfigResponse(MapConfigDto Map, int PageSize, int SessionIdleMinutes);

public sealed record UserListItem(int Id, string FullName, string Username, string Role, bool IsActive);

public sealed record CreateUserRequest(string? FullName, string? Username, string? Password, string? Role);

public sealed record UpdateUserRequest(string? FullName, string? Username, string? Role, string? NewPassword);

public sealed record CategoryDto(int Id, string NameAr, string NameEn);

public sealed record CategoryRequest(string? NameAr, string? NameEn);
