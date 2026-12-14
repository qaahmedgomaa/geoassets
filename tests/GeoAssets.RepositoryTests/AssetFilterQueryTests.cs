using GeoAssets.Application.Domain;
using GeoAssets.Application.Rules;
using GeoAssets.Data.Repositories;
using Microsoft.EntityFrameworkCore;

namespace GeoAssets.RepositoryTests;

// T-15 (Refs #25): TC-12 and TC-89 (query part) on real SQLite — REQ-AST-08, REQ-AST-09, BR-04, BR-23.
public sealed class AssetFilterQueryTests(SqliteDatabase sqlite) : IClassFixture<SqliteDatabase>, IAsyncLifetime
{
    private int _trees, _lights;

    public async Task InitializeAsync()
    {
        await using var db = sqlite.CreateContext();
        if (await db.Categories.AnyAsync(c => c.NameEnKey == "trees-f"))   // one data set per class (xUnit creates one instance per test)
        {
            _trees = (await db.Categories.SingleAsync(c => c.NameEnKey == "trees-f")).Id;
            _lights = (await db.Categories.SingleAsync(c => c.NameEnKey == "lights-f")).Id;
            return;
        }
        var now = DateTime.UtcNow;
        var t = new Category { NameAr = "أشجار-ف", NameEn = "Trees-f", NameArKey = "أشجار-ف", NameEnKey = "trees-f", CreatedAtUtc = now, UpdatedAtUtc = now };
        var l = new Category { NameAr = "إنارة-ف", NameEn = "Lights-f", NameArKey = "إنارة-ف", NameEnKey = "lights-f", CreatedAtUtc = now, UpdatedAtUtc = now };
        db.Categories.AddRange(t, l);
        await db.SaveChangesAsync();
        var n = 0;
        Asset A(string name, Category c, AssetStatus s, string date, bool arch = false) => new()
        {
            AssetNumber = AssetNumber.Format(++n),
            Name = name,
            NameKey = TextRules.SearchKey(name),
            CategoryId = c.Id,
            Status = s,
            Latitude = 24.7,
            Longitude = 46.7,
            RegistrationDate = DateOnly.Parse(date, System.Globalization.CultureInfo.InvariantCulture),
            IsArchived = arch,
            ArchivedAtUtc = arch ? now : null,
            CreatedAtUtc = now,
            UpdatedAtUtc = now,
        };
        db.Assets.AddRange(
            A("Light Pole 12", l, AssetStatus.Good, "2026-11-01"),              // GA-000001
            A("أشجار الحديقة", t, AssetStatus.NeedsMaintenance, "2026-11-30"),  // GA-000002
            A("Light Pole 12", l, AssetStatus.OutOfService, "2026-12-01"),      // GA-000003 same name (BR-20)
            A("Pole 100% new_one", l, AssetStatus.Good, "2026-11-15"),          // GA-000004 wildcard characters
            A("Light Pole archived", l, AssetStatus.Good, "2026-11-10", arch: true)); // GA-000005
        await db.SaveChangesAsync();
        (_trees, _lights) = (t.Id, l.Id);
    }

    public Task DisposeAsync() => Task.CompletedTask;

    private async Task<string[]> Numbers(AssetFilter f)
    {
        await using var db = sqlite.CreateContext();
        return await db.Assets.AsNoTracking().ApplyFilter(f).OrderBy(a => a.AssetNumber).Select(a => a.AssetNumber).ToArrayAsync();
    }

    private static AssetFilter Q(string q) => AssetFilter.Parse(q, null, null, null, null);

    [Fact] // TC-12
    public async Task Search_rules()
    {
        Assert.Equal(["GA-000001", "GA-000003", "GA-000004"], await Numbers(Q("pole")));          // partial, case-insensitive, archived excluded
        Assert.Equal(["GA-000001", "GA-000003"], await Numbers(Q("Light Pole 12")));             // same name twice (BR-20)
        Assert.Equal(["GA-000003"], await Numbers(Q("GA-000003")));                               // number
        Assert.Equal(["GA-000003"], await Numbers(Q("ga-000003")));
        Assert.Equal(["GA-000004"], await Numbers(Q("100%")));                                     // % is literal
        Assert.Equal(["GA-000004"], await Numbers(Q("new_one")));                                  // _ is literal
        Assert.Empty(await Numbers(Q("pole_1")));                                                  // as a wildcard _ would match "pole 1"
        Assert.Empty(await Numbers(Q("pole%12")));                                                 // as a wildcard % would match "pole 12"
        Assert.Empty(await Numbers(Q("archived")));                                                // BR-04
        Assert.Empty(await Numbers(Q("nothing matches")));
    }

    [Fact] // TC-89 query part: stored name unchanged, found by the plain spelling
    public async Task Arabic_search_finds_variant_spellings()
    {
        Assert.Equal(["GA-000002"], await Numbers(Q("اشجار")));
        Assert.Equal(["GA-000002"], await Numbers(Q("حديقه")));
        await using var db = sqlite.CreateContext();
        Assert.Equal("أشجار الحديقة", (await db.Assets.SingleAsync(a => a.AssetNumber == "GA-000002")).Name);
    }

    [Fact] // REQ-AST-09 AC1, AC2, AC5
    public async Task Filters_combine_and_dates_are_inclusive()
    {
        Assert.Equal(["GA-000001", "GA-000002", "GA-000004"], await Numbers(AssetFilter.Parse(null, null, null, "2026-11-01", "2026-11-30")));
        Assert.Equal(["GA-000002"], await Numbers(AssetFilter.Parse(null, null, null, "2026-11-30", "2026-11-30")));
        Assert.Equal(["GA-000002"], await Numbers(AssetFilter.Parse(null, _trees.ToString(System.Globalization.CultureInfo.InvariantCulture), "NEEDS_MAINTENANCE", null, null)));
        Assert.Equal(["GA-000001", "GA-000004"], await Numbers(AssetFilter.Parse("pole", _lights.ToString(System.Globalization.CultureInfo.InvariantCulture), "GOOD", null, null)));
    }
}
