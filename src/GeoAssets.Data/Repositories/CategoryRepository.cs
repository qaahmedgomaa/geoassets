using GeoAssets.Application.Abstractions;
using GeoAssets.Application.Domain;
using Microsoft.EntityFrameworkCore;

namespace GeoAssets.Data.Repositories;

public sealed class CategoryRepository(GeoAssetsDbContext db) : ICategoryRepository
{
    public async Task<IReadOnlyList<Category>> ListAsync(CancellationToken ct = default) =>
        await db.Categories.AsNoTracking().OrderBy(c => c.Id).ToListAsync(ct);

    public Task<Category?> GetForUpdateAsync(int id, CancellationToken ct = default) =>
        db.Categories.SingleOrDefaultAsync(c => c.Id == id, ct);

    public Task<bool> NameArTakenAsync(string key, int? exceptId, CancellationToken ct = default) =>
        db.Categories.AnyAsync(c => c.NameArKey == key && c.Id != exceptId, ct);

    public Task<bool> NameEnTakenAsync(string key, int? exceptId, CancellationToken ct = default) =>
        db.Categories.AnyAsync(c => c.NameEnKey == key && c.Id != exceptId, ct);

    public Task<bool> IsUsedAsync(int id, CancellationToken ct = default) =>
        db.Assets.AnyAsync(a => a.CategoryId == id, ct); // archived included (BR-11)

    public async Task AddAsync(Category category, CancellationToken ct = default)
    {
        db.Categories.Add(category);
        await db.SaveChangesAsync(ct);
    }

    public async Task RemoveAsync(Category category, CancellationToken ct = default)
    {
        db.Categories.Remove(category);
        await db.SaveChangesAsync(ct);
    }

    public Task SaveAsync(CancellationToken ct = default) => db.SaveChangesAsync(ct);
}
