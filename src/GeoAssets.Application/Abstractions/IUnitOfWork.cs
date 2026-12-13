namespace GeoAssets.Application.Abstractions;

/// <summary>Opens one database transaction for a service method that changes several rows (technical-spec 1.2).</summary>
public interface IUnitOfWork
{
    Task<ITransactionScope> BeginAsync(CancellationToken ct = default);
}

/// <summary>An open transaction; disposed without <see cref="CommitAsync"/> it rolls back.</summary>
public interface ITransactionScope : IAsyncDisposable
{
    Task CommitAsync(CancellationToken ct = default);
}
