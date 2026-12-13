using GeoAssets.Application.Abstractions;
using GeoAssets.Application.Domain;
using Microsoft.EntityFrameworkCore;

namespace GeoAssets.Data.Repositories;

/// <summary>Asset-number counter (technical-spec 4.4): UPDATE … SET value = value + 1, then read, in the caller's transaction.</summary>
public sealed class CounterRepository(GeoAssetsDbContext db) : ICounterRepository
{
    public async Task<int> NextAssetNumberAsync(CancellationToken ct = default)
    {
        if (db.Database.CurrentTransaction is null)
        {
            throw new InvalidOperationException("NextAssetNumberAsync must run inside a transaction (BR-01).");
        }
        await db.Counters.Where(c => c.Name == Counter.AssetNumber)
            .ExecuteUpdateAsync(s => s.SetProperty(c => c.Value, c => c.Value + 1), ct);
        return await db.Counters.Where(c => c.Name == Counter.AssetNumber).Select(c => c.Value).SingleAsync(ct);
    }
}
