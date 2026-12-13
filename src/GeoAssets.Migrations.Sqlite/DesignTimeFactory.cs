using GeoAssets.Data;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Design;

namespace GeoAssets.Migrations.Sqlite;

/// <summary>Used by `dotnet ef migrations add` only.</summary>
public sealed class DesignTimeFactory : IDesignTimeDbContextFactory<GeoAssetsDbContext>
{
    public GeoAssetsDbContext CreateDbContext(string[] args) =>
        new(new DbContextOptionsBuilder<GeoAssetsDbContext>().UseGeoAssetsSqlite("Data Source=design.db").Options);
}
