using System.Net;
using System.Net.Http.Json;
using GeoAssets.Api.Seeding;
using GeoAssets.Data;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.DependencyInjection;

namespace GeoAssets.ApiTests;

/// <summary>TC-91 demo-mode guard and demo data (NFR-07, NFR-08, ADR-09; T-28).</summary>
public class DemoModeTests
{
    [Theory]
    [InlineData("http://localhost:5000")]
    [InlineData("http://127.0.0.1:5000")]
    [InlineData("http://[::1]:5000")]
    [InlineData("http://localhost:5000;http://127.0.0.1:5001")]
    public void Loopback_only_may_start(string urls) =>
        Assert.Null(DemoMode.Refusal(urls, [], portsOnAllInterfaces: false, inIis: false));

    [Theory]
    [InlineData("http://0.0.0.0:5000")]
    [InlineData("http://*:5000")]
    [InlineData("http://+:5000")]
    [InlineData("http://geoassets.example:5000")]
    [InlineData("http://192.168.1.10:5000")]
    [InlineData("http://localhost:5000;http://0.0.0.0:5001")]
    [InlineData("http://localhost.example:5000")]
    public void Network_address_is_refused_with_a_clear_message(string urls)
    {
        var why = DemoMode.Refusal(urls, [], portsOnAllInterfaces: false, inIis: false);
        Assert.NotNull(why);
        Assert.Contains("this computer only", why, StringComparison.Ordinal);
    }

    [Fact]
    public void Kestrel_endpoint_on_the_network_is_refused() =>
        Assert.NotNull(DemoMode.Refusal("http://localhost:5000", ["http://0.0.0.0:6000"], false, false));

    [Fact]
    public void Http_ports_without_urls_are_refused() =>
        Assert.NotNull(DemoMode.Refusal(null, [], portsOnAllInterfaces: true, inIis: false));

    [Fact]
    public void Iis_is_refused() =>
        Assert.NotNull(DemoMode.Refusal("http://localhost:5000", [], false, inIis: true));

    [Fact]
    public async Task First_start_loads_the_demo_set_second_start_changes_nothing()
    {
        var dir = Path.Combine(Path.GetTempPath(), "geoassets-api-tests", Guid.NewGuid().ToString("N"));
        (string, string)[] demo = [("DataDir", dir), ("Demo:Enabled", "true"), ("urls", "http://localhost:5000")];

        using (var first = new ApiFactoryWith(demo))
        {
            var client = first.CreateApiClient();
            var login = await client.PostAsJsonAsync("/api/auth/login", new { username = "admin", password = "admin1234" });
            Assert.Equal(HttpStatusCode.OK, login.StatusCode);
            var (assets, archived, users, cats) = await Counts(first);
            Assert.Equal((45, 1, 4, 5), (assets, archived, users, cats));
            await Rename(first);                                   // a change the second start must keep
        }
        using (var second = new ApiFactoryWith(demo))
        {
            second.CreateApiClient();
            Assert.Equal((45, 1, 4, 5), await Counts(second));
            await using var scope = second.Services.CreateAsyncScope();
            var db = scope.ServiceProvider.GetRequiredService<GeoAssetsDbContext>();
            Assert.Equal("Changed by the user", (await db.Assets.SingleAsync(a => a.AssetNumber == "GA-000001")).Name);
            Assert.Equal(46, await db.Counters.Select(c => c.Value).SingleAsync());
        }
    }

    [Fact]
    public async Task Demo_mode_off_loads_nothing_and_seed_demo_is_refused()
    {
        using var factory = new ApiFactory();
        factory.CreateApiClient();
        Assert.Equal((0, 0, 0, 0), await Counts(factory));
        Assert.Equal(1, await SeedCommands.SeedDemoAsync(factory.Services, demoEnabled: false));
        Assert.Equal((0, 0, 0, 0), await Counts(factory));
    }

    [Fact]
    public async Task Seed_demo_never_adds_to_a_database_that_has_data()
    {
        using var factory = new ApiFactory();
        factory.CreateApiClient();
        await using (var scope = factory.Services.CreateAsyncScope())
        {
            var db = scope.ServiceProvider.GetRequiredService<GeoAssetsDbContext>();
            db.Categories.Add(new Application.Domain.Category { NameAr = "قائمة", NameEn = "Existing", NameArKey = "قائمة", NameEnKey = "existing" });
            await db.SaveChangesAsync();
        }
        Assert.Equal(1, await SeedCommands.SeedDemoAsync(factory.Services, demoEnabled: true));
        Assert.Equal((0, 0, 0, 1), await Counts(factory));
    }

    private static async Task<(int Active, int Archived, int Users, int Categories)> Counts(ApiFactory f)
    {
        await using var scope = f.Services.CreateAsyncScope();
        var db = scope.ServiceProvider.GetRequiredService<GeoAssetsDbContext>();
        return (await db.Assets.CountAsync(a => !a.IsArchived), await db.Assets.CountAsync(a => a.IsArchived),
            await db.Users.CountAsync(), await db.Categories.CountAsync());
    }

    private static async Task Rename(ApiFactory f)
    {
        await using var scope = f.Services.CreateAsyncScope();
        var db = scope.ServiceProvider.GetRequiredService<GeoAssetsDbContext>();
        var a = await db.Assets.SingleAsync(x => x.AssetNumber == "GA-000001");
        a.Name = "Changed by the user";
        await db.SaveChangesAsync();
    }
}
