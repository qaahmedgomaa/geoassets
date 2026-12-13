using GeoAssets.Application.Domain;

namespace GeoAssets.Application.Abstractions;

public interface ICategoryRepository
{
    Task<IReadOnlyList<Category>> ListAsync(CancellationToken ct = default);
    Task<Category?> GetForUpdateAsync(int id, CancellationToken ct = default);
    Task<bool> NameArTakenAsync(string key, int? exceptId, CancellationToken ct = default);
    Task<bool> NameEnTakenAsync(string key, int? exceptId, CancellationToken ct = default);

    /// <summary>True when any asset uses the category, archived assets included (BR-11).</summary>
    Task<bool> IsUsedAsync(int id, CancellationToken ct = default);
    Task AddAsync(Category category, CancellationToken ct = default);
    Task RemoveAsync(Category category, CancellationToken ct = default);
    Task SaveAsync(CancellationToken ct = default);
}
