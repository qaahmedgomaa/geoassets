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
}
