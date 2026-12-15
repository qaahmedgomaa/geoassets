using System.Diagnostics;
using System.Security.Cryptography;
using GeoAssets.Application.Abstractions;
using GeoAssets.Data;

namespace GeoAssets.Api.Seeding;

/// <summary>`seed-demo` and `seed-10k` commands and the demo first-start load (ADR-09, test-strategy TC-74, TC-91).</summary>
public static class SeedCommands
{
    /// <summary>`seed-demo`: demo mode only; loads the demo set into an empty database.</summary>
    public static async Task<int> SeedDemoAsync(IServiceProvider services, bool demoEnabled)
    {
        ArgumentNullException.ThrowIfNull(services);
        if (!demoEnabled)
        {
            await Console.Error.WriteLineAsync("seed-demo is refused: demo mode is off (Demo:Enabled = false). Demo accounts are never added to a real installation.");
            return 1;
        }
        var n = await LoadDemoIfEmptyAsync(services);
        await Console.Out.WriteLineAsync(n > 0 ? $"Demo data loaded: {n} assets." : "The database is not empty. Nothing changed.");
        return n > 0 ? 0 : 1;
    }

    /// <summary>Demo first start: loads the demo set only when the database is empty; later starts change nothing.</summary>
    public static async Task<int> LoadDemoIfEmptyAsync(IServiceProvider services)
    {
        await using var scope = services.CreateAsyncScope();
        var sp = scope.ServiceProvider;
        return await Seeder.SeedDemoAsync(sp.GetRequiredService<GeoAssetsDbContext>(), sp.GetRequiredService<IPasswordHasher>(),
            sp.GetRequiredService<IBoundary>(), sp.GetRequiredService<TimeProvider>());
    }

    /// <summary>
    /// `seed-10k` (NFR-05 initial volume): 10,000 active + 200 archived assets and 50 users (vol01 … vol50, vol01–05 Admin)
    /// into an empty database. Their password comes from GEOASSETS_SEED_PASSWORD, or a random one is shown once on the console.
    /// </summary>
    public static async Task<int> Seed10kAsync(IServiceProvider services)
    {
        ArgumentNullException.ThrowIfNull(services);
        var password = Environment.GetEnvironmentVariable("GEOASSETS_SEED_PASSWORD");
        var shown = string.IsNullOrEmpty(password);
        if (shown) password = "Vol-" + Convert.ToHexString(RandomNumberGenerator.GetBytes(8));
        await using var scope = services.CreateAsyncScope();
        var sp = scope.ServiceProvider;
        var watch = Stopwatch.StartNew();
        var n = await Seeder.Seed10kAsync(sp.GetRequiredService<GeoAssetsDbContext>(), sp.GetRequiredService<IPasswordHasher>(),
            sp.GetRequiredService<IBoundary>(), sp.GetRequiredService<TimeProvider>(), password!);
        if (n == 0)
        {
            await Console.Error.WriteLineAsync("seed-10k is refused: the database is not empty. Use a new DataDir.");
            return 1;
        }
        await Console.Out.WriteLineAsync($"Volume data loaded: {n} assets (10,000 active, 200 archived), 50 users in {watch.Elapsed.TotalSeconds:0.0} s.");
        if (shown) await Console.Out.WriteLineAsync($"Password of vol01 … vol50 (shown once, not logged): {password}");
        return 0;
    }
}
