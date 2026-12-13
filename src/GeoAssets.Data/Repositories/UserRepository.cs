using GeoAssets.Application.Abstractions;
using GeoAssets.Application.Domain;
using Microsoft.EntityFrameworkCore;

namespace GeoAssets.Data.Repositories;

public sealed class UserRepository(GeoAssetsDbContext db) : IUserRepository
{
    public Task<User?> FindByUsernameKeyAsync(string usernameKey, CancellationToken ct = default) =>
        db.Users.AsNoTracking().SingleOrDefaultAsync(u => u.UsernameKey == usernameKey, ct);

    public Task<User?> GetByIdAsync(int id, CancellationToken ct = default) =>
        db.Users.AsNoTracking().SingleOrDefaultAsync(u => u.Id == id, ct);

    public Task<bool> AnyAdminAsync(CancellationToken ct = default) =>
        db.Users.AnyAsync(u => u.Role == Role.Admin, ct);

    public async Task AddAsync(User user, CancellationToken ct = default)
    {
        db.Users.Add(user);
        await db.SaveChangesAsync(ct);
    }

    public Task UpdatePasswordHashAsync(int id, string passwordHash, CancellationToken ct = default) =>
        db.Users.Where(u => u.Id == id).ExecuteUpdateAsync(s => s.SetProperty(u => u.PasswordHash, passwordHash), ct);

    public async Task<IReadOnlyList<User>> ListAsync(CancellationToken ct = default) =>
        await db.Users.AsNoTracking().OrderBy(u => u.UsernameKey).ToListAsync(ct);

    public Task<User?> GetForUpdateAsync(int id, CancellationToken ct = default) =>
        db.Users.SingleOrDefaultAsync(u => u.Id == id, ct);

    public Task<bool> UsernameKeyTakenAsync(string usernameKey, int? exceptId, CancellationToken ct = default) =>
        db.Users.AnyAsync(u => u.UsernameKey == usernameKey && u.Id != exceptId, ct);

    public Task<int> CountActiveAdminsExceptAsync(int userId, CancellationToken ct = default) =>
        db.Users.CountAsync(u => u.Role == Role.Admin && u.IsActive && u.Id != userId, ct);

    public Task DeleteSessionsAsync(int userId, CancellationToken ct = default) =>
        db.Sessions.Where(s => s.UserId == userId).ExecuteDeleteAsync(ct);

    public Task SaveAsync(CancellationToken ct = default) => db.SaveChangesAsync(ct);
}
