using Microsoft.EntityFrameworkCore;

namespace GeoAssets.Data;

public static class DataServiceExtensions
{
    public const string SqliteMigrationsAssembly = "GeoAssets.Migrations.Sqlite";

    /// <summary>SQLite provider with its migration set (ADR-11). Oracle is added in T-34.</summary>
    public static DbContextOptionsBuilder UseGeoAssetsSqlite(this DbContextOptionsBuilder options, string connectionString)
    {
        ArgumentNullException.ThrowIfNull(options);
        return options.UseSqlite(connectionString, o => o.MigrationsAssembly(SqliteMigrationsAssembly));
    }

    /// <inheritdoc cref="UseGeoAssetsSqlite(DbContextOptionsBuilder, string)"/>
    public static DbContextOptionsBuilder<T> UseGeoAssetsSqlite<T>(this DbContextOptionsBuilder<T> options, string connectionString)
        where T : DbContext
    {
        ((DbContextOptionsBuilder)options).UseGeoAssetsSqlite(connectionString);
        return options;
    }
}
