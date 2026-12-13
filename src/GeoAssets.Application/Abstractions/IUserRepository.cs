using GeoAssets.Application.Domain;

namespace GeoAssets.Application.Abstractions;

public interface IUserRepository
{
    Task<User?> FindByUsernameKeyAsync(string usernameKey, CancellationToken ct = default);
    Task<User?> GetByIdAsync(int id, CancellationToken ct = default);
    Task<bool> AnyAdminAsync(CancellationToken ct = default);
    Task AddAsync(User user, CancellationToken ct = default);
    Task UpdatePasswordHashAsync(int id, string passwordHash, CancellationToken ct = default);
}
