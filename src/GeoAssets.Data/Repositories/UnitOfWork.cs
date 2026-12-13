using GeoAssets.Application.Abstractions;
using Microsoft.EntityFrameworkCore.Storage;

namespace GeoAssets.Data.Repositories;

/// <summary>One transaction per service method (technical-spec 1.2). On SQLite the transaction starts IMMEDIATE.</summary>
public sealed class UnitOfWork(GeoAssetsDbContext db) : IUnitOfWork
{
    public async Task<ITransactionScope> BeginAsync(CancellationToken ct = default) =>
        new Scope(await db.Database.BeginTransactionAsync(ct));

    private sealed class Scope(IDbContextTransaction tx) : ITransactionScope
    {
        public Task CommitAsync(CancellationToken ct = default) => tx.CommitAsync(ct);
        public ValueTask DisposeAsync() => tx.DisposeAsync();
    }
}
