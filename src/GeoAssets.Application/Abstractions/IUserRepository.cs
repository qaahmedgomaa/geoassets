using GeoAssets.Application.Domain;

namespace GeoAssets.Application.Abstractions;

public interface IUserRepository
{
    Task<User?> FindByUsernameKeyAsync(string usernameKey, CancellationToken ct = default);
    Task<User?> GetByIdAsync(int id, CancellationToken ct = default);
    Task<bool> AnyAdminAsync(CancellationToken ct = default);
    Task AddAsync(User user, CancellationToken ct = default);
    Task UpdatePasswordHashAsync(int id, string passwordHash, CancellationToken ct = default);
    Task<IReadOnlyList<User>> ListAsync(CancellationToken ct = default);

    /// <summary>Tracked user for a change inside a transaction; null when unknown.</summary>
    Task<User?> GetForUpdateAsync(int id, CancellationToken ct = default);
    Task<bool> UsernameKeyTakenAsync(string usernameKey, int? exceptId, CancellationToken ct = default);
    Task<int> CountActiveAdminsExceptAsync(int userId, CancellationToken ct = default);
    Task DeleteSessionsAsync(int userId, CancellationToken ct = default);
    Task SaveAsync(CancellationToken ct = default);
}
