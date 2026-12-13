using GeoAssets.Data;
using Microsoft.EntityFrameworkCore;

namespace GeoAssets.RepositoryTests;

/// <summary>A fresh SQLite file per test class, migrated with the real migration set (test-strategy 2).</summary>
public sealed class SqliteDatabase : IAsyncLifetime
{
    private readonly string _path = Path.Combine(Path.GetTempPath(), $"geoassets-test-{Guid.NewGuid():N}.db");

    public string ConnectionString => $"Data Source={_path};Pooling=False";

    public GeoAssetsDbContext CreateContext() =>
        new(new DbContextOptionsBuilder<GeoAssetsDbContext>().UseGeoAssetsSqlite(ConnectionString).Options);

    public async Task InitializeAsync()
    {
        await using var db = CreateContext();
        await db.Database.MigrateAsync();
    }

    public Task DisposeAsync()
    {
        foreach (var f in new[] { _path, _path + "-wal", _path + "-shm" })
        {
            if (File.Exists(f)) File.Delete(f);
        }
        return Task.CompletedTask;
    }
}
