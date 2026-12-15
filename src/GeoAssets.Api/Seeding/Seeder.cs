using GeoAssets.Application.Abstractions;
using GeoAssets.Application.Domain;
using GeoAssets.Application.Rules;
using GeoAssets.Data;
using Microsoft.EntityFrameworkCore;

namespace GeoAssets.Api.Seeding;

/// <summary>
/// Data sets of ADR-09 and test-strategy: the demo set (same data as the approved prototype: 5 categories,
/// 45 active assets + 1 archived, 4 users) and the volume set `seed-10k` (NFR-05: 10,000 active assets + 200 archived,
/// 50 users). Both write only into an <b>empty</b> database (no users, no categories, no assets): they never change
/// or add to real data. Points are kept inside the Saudi Arabia boundary (BR-16). No images (none ship with the app).
/// </summary>
public static class Seeder
{
    private static readonly (string Ar, string En)[] Categories =
    [
        ("أعمدة الإنارة", "Street lights"), ("الأشجار", "Trees"), ("اللوحات الإرشادية", "Signs"),
        ("المقاعد العامة", "Public benches"), ("حاويات النفايات", "Waste bins"),
    ];

    private static readonly (double Lat, double Lon)[] Cities =
    [
        (24.7136, 46.6753), (21.5433, 39.1728), (26.4207, 50.0888), (24.4672, 39.6112),
        (18.2164, 42.5053), (28.3838, 36.5550), (21.4225, 39.8262),
    ];

    private static readonly string[][] Names =
    [
        ["عمود إنارة – طريق الملك فهد", "عمود إنارة – شارع التحلية", "Light Pole 12", "عمود إنارة – حي النخيل"],
        ["شجرة نخيل – الحديقة العامة", "شجرة سدر", "Palm tree – Corniche", "شجرة غاف"],
        ["لوحة إرشادية – مخرج 5", "لوحة اسم شارع", "Speed sign 80", "لوحة توجيه المستشفى"],
        ["مقعد خشبي – الحديقة", "مقعد حجري", "Bench – Park gate", "مقعد ظل"],
        ["حاوية نفايات – السوق", "حاوية تدوير", "Waste bin 7", "حاوية كبيرة"],
    ];

    private static readonly AssetStatus[] Statuses =
        [AssetStatus.Good, AssetStatus.Good, AssetStatus.NeedsMaintenance, AssetStatus.Good, AssetStatus.OutOfService, AssetStatus.Good, AssetStatus.NeedsMaintenance];

    /// <summary>Demo accounts of ADR-09 / the prototype. Demo only: loaded only when demo mode is on.</summary>
    public static readonly (string FullName, string Username, string Password, Role Role, bool Active)[] DemoUsers =
    [
        ("عبدالله الحربي", "admin", "admin1234", Role.Admin, true),
        ("Fahad Al-Qahtani", "fahad", "fahad1234", Role.Admin, true),
        ("سارة العتيبي", "viewer", "viewer1234", Role.Viewer, true),
        ("خالد الدوسري", "khalid", "khalid1234", Role.Viewer, false),
    ];

    /// <summary>True when there are no users, no categories and no assets (first start).</summary>
    public static async Task<bool> IsEmptyAsync(GeoAssetsDbContext db, CancellationToken ct = default) =>
        !await db.Users.AnyAsync(ct) && !await db.Categories.AnyAsync(ct) && !await db.Assets.AnyAsync(ct);

    public static Task<int> SeedDemoAsync(GeoAssetsDbContext db, IPasswordHasher hasher, IBoundary boundary, TimeProvider clock, CancellationToken ct = default) =>
        SeedAsync(db, hasher, boundary, clock, active: 45, archived: 1, users: DemoUsers, spreadKm: 45, ct);

    public static Task<int> Seed10kAsync(GeoAssetsDbContext db, IPasswordHasher hasher, IBoundary boundary, TimeProvider clock, string password, CancellationToken ct = default)
    {
        var users = Enumerable.Range(1, 50)
            .Select(i => ($"Volume user {i:00}", $"vol{i:00}", password, i <= 5 ? Role.Admin : Role.Viewer, true))
            .ToArray();
        return SeedAsync(db, hasher, boundary, clock, active: 10_000, archived: 200, users, spreadKm: 60, ct);
    }

    private static async Task<int> SeedAsync(
        GeoAssetsDbContext db, IPasswordHasher hasher, IBoundary boundary, TimeProvider clock,
        int active, int archived, (string FullName, string Username, string Password, Role Role, bool Active)[] users,
        double spreadKm, CancellationToken ct)
    {
        if (!await IsEmptyAsync(db, ct)) return 0;
        var now = clock.GetUtcNow().UtcDateTime;
        var today = RiyadhDate.Today(clock);
        await using var tx = await db.Database.BeginTransactionAsync(ct);

        var hashes = new Dictionary<string, string>();
        foreach (var u in users)
        {
            if (!hashes.TryGetValue(u.Password, out var hash)) hashes[u.Password] = hash = hasher.Hash(u.Password);
            db.Users.Add(new User
            {
                FullName = u.FullName,
                Username = u.Username,
                UsernameKey = TextRules.UsernameKey(u.Username),
                PasswordHash = hash,
                Role = u.Role,
                IsActive = u.Active,
                CreatedAtUtc = now,
                UpdatedAtUtc = now,
            });
        }
        var cats = Categories.Select(c => new Category
        {
            NameAr = c.Ar,
            NameEn = c.En,
            NameArKey = TextRules.NameKey(c.Ar),
            NameEnKey = TextRules.NameKey(c.En),
            CreatedAtUtc = now,
            UpdatedAtUtc = now,
        }).ToList();
        db.Categories.AddRange(cats);
        await db.SaveChangesAsync(ct);

        var rnd = new Random(7);                                  // same data every time
        var spread = spreadKm / 111.0;                            // degrees, about ± spreadKm / 2
        var total = active + archived;
        for (var i = 1; i <= total; i++)
        {
            var c = i % cats.Count;
            var city = Cities[i % Cities.Length];
            double lat, lon;
            do
            {
                lat = Math.Round(city.Lat + (rnd.NextDouble() - .5) * spread, 6);
                lon = Math.Round(city.Lon + (rnd.NextDouble() - .5) * spread, 6);
            }
            while (!boundary.Covers(lat, lon));
            if (i == 1) (lat, lon) = (24.7136, 46.6753);
            var name = Names[c][i % 4];
            var isArchived = i > active;
            var created = now.AddMinutes(-(total - i));           // newest = highest number
            db.Assets.Add(new Asset
            {
                AssetNumber = AssetNumber.Format(i),
                Name = name,
                NameKey = TextRules.SearchKey(name),
                CategoryId = cats[c].Id,
                Status = Statuses[i % Statuses.Length],
                Latitude = lat,
                Longitude = lon,
                Notes = i % 4 == 0 ? "يحتاج إلى فحص دوري." : null,
                RegistrationDate = today.AddDays(-(int)((long)(total - i) * 400 / total)),   // spread over about 13 months
                IsArchived = isArchived,
                ArchivedAtUtc = isArchived ? now : null,
                CreatedAtUtc = created,
                UpdatedAtUtc = created,
            });
            if (i % 1000 == 0) { await db.SaveChangesAsync(ct); db.ChangeTracker.Clear(); }
        }
        await db.SaveChangesAsync(ct);
        await db.Counters.Where(x => x.Name == Counter.AssetNumber).ExecuteUpdateAsync(s => s.SetProperty(x => x.Value, total), ct);
        await tx.CommitAsync(ct);
        return total;
    }
}
