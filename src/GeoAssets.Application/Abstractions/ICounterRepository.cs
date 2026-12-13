namespace GeoAssets.Application.Abstractions;

public interface ICounterRepository
{
    /// <summary>Increments the asset-number counter and returns the new value. Call inside a transaction (BR-01).</summary>
    Task<int> NextAssetNumberAsync(CancellationToken ct = default);
}
