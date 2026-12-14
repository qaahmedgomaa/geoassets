using GeoAssets.Application.Domain;
using GeoAssets.Application.Services;
using GeoAssets.Data.Repositories;

namespace GeoAssets.RepositoryTests;

// T-14 (Refs #24): TC-08 on real SQLite — same category, active only, asset itself excluded, box only (BR-04, BR-08, BR-21).
public sealed class NearbyQueryTests(SqliteDatabase sqlite) : IClassFixture<SqliteDatabase>
{
    private const double Lat = 24.713600, Lon = 46.675300;

    [Fact]
    public async Task Finds_only_active_assets_of_the_same_category_inside_the_box_and_not_itself()
    {
        int trees, lights, self, near, archived, otherCategory, far;
        await using (var db = sqlite.CreateContext())
        {
            var now = DateTime.UtcNow;
            var t = new Category { NameAr = "أشجار-ق", NameEn = "Trees-q", NameArKey = "أشجار-ق", NameEnKey = "trees-q", CreatedAtUtc = now, UpdatedAtUtc = now };
            var l = new Category { NameAr = "إنارة-ق", NameEn = "Lights-q", NameArKey = "إنارة-ق", NameEnKey = "lights-q", CreatedAtUtc = now, UpdatedAtUtc = now };
            db.Categories.AddRange(t, l);
            await db.SaveChangesAsync();
            var n = 900;
            Asset A(Category c, double lat, double lon, bool arch = false) => new()
            {
                AssetNumber = $"GA-{++n:D6}",
                Name = "Palm",
                NameKey = "palm",
                CategoryId = c.Id,
                Status = AssetStatus.Good,
                Latitude = lat,
                Longitude = lon,
                RegistrationDate = new DateOnly(2026, 12, 14),
                IsArchived = arch,
                ArchivedAtUtc = arch ? now : null,
                CreatedAtUtc = now,
                UpdatedAtUtc = now,
            };
            var aSelf = A(t, Lat, Lon);
            var aNear = A(t, Lat + 0.00005, Lon);          // ≈ 5.6 m north
            var aArchived = A(t, Lat, Lon + 0.00003, arch: true);
            var aOther = A(l, Lat + 0.00002, Lon);
            var aFar = A(t, Lat + 0.0003, Lon);            // ≈ 33 m: outside the box
            db.Assets.AddRange(aSelf, aNear, aArchived, aOther, aFar);
            await db.SaveChangesAsync();
            (trees, lights, self, near, archived, otherCategory, far) = (t.Id, l.Id, aSelf.Id, aNear.Id, aArchived.Id, aOther.Id, aFar.Id);
        }

        await using var ctx = sqlite.CreateContext();
        var found = await new AssetRepository(ctx).FindNearbyCandidatesAsync(trees, NearbyBox.Around(Lat, Lon), self);

        Assert.Equal([near], found.Select(c => c.Id));
        Assert.Equal("GA-000902", found[0].AssetNumber);

        var onAdd = await new AssetRepository(ctx).FindNearbyCandidatesAsync(trees, NearbyBox.Around(Lat, Lon), null);
        Assert.Equal(new[] { self, near }.Order(), onAdd.Select(c => c.Id).Order());
        _ = (lights, archived, otherCategory, far);
    }
}
