using GeoAssets.Application.Domain;
using Microsoft.Data.Sqlite;
using Microsoft.EntityFrameworkCore;

namespace GeoAssets.RepositoryTests;

// T-02 (Refs #16): a fresh database has all tables, keys, checks and indexes; TC-17 constraints hold on real SQLite.
public sealed class SchemaTests(SqliteDatabase db) : IClassFixture<SqliteDatabase>
{
    private static readonly DateTime Now = new(2026, 12, 13, 8, 0, 0, DateTimeKind.Utc);

    [Fact]
    public async Task Fresh_database_has_all_tables_and_indexes()
    {
        await using var ctx = db.CreateContext();
        var names = await ctx.Database.SqlQueryRaw<string>(
            "SELECT name AS \"Value\" FROM sqlite_master WHERE type IN ('table','index') AND name NOT LIKE 'sqlite_%'").ToListAsync();

        foreach (var expected in new[] { "users", "sessions", "categories", "assets", "counters",
                     "ux_users_username_key", "ux_categories_name_ar_key", "ux_categories_name_en_key", "ux_assets_asset_number",
                     "ix_assets_list", "ix_assets_nearby", "ix_assets_status", "ix_assets_category", "ix_sessions_user_id", "ix_sessions_expires_utc" })
        {
            Assert.Contains(expected, names);
        }
        Assert.All(names, n => Assert.True(n.Length <= 30, $"identifier '{n}' longer than 30 characters (Oracle)"));
    }

    [Fact]
    public async Task Counter_row_for_asset_numbers_exists_at_zero()
    {
        await using var ctx = db.CreateContext();
        var counter = await ctx.Counters.SingleAsync(c => c.Name == "asset_number");
        Assert.Equal(0, counter.Value);
    }

    [Fact] // TC-17, BR-22
    public async Task Username_key_is_unique()
    {
        await using var ctx = db.CreateContext();
        ctx.Users.Add(NewUser("Ahmed", "ahmed"));
        await ctx.SaveChangesAsync();
        ctx.Users.Add(NewUser("AHMED", "ahmed"));
        await AssertUniqueViolation(ctx);
    }

    [Fact] // TC-17, BR-15
    public async Task Category_name_keys_are_unique_per_language()
    {
        await using (var ctx = db.CreateContext())
        {
            ctx.Categories.Add(NewCategory("إنارة", "Lighting"));
            await ctx.SaveChangesAsync();
        }
        await using (var ctx = db.CreateContext())
        {
            ctx.Categories.Add(NewCategory("إنارة", "Street lighting"));
            await AssertUniqueViolation(ctx);
        }
        await using (var ctx = db.CreateContext())
        {
            ctx.Categories.Add(NewCategory("إنارة الشوارع", "Lighting"));
            await AssertUniqueViolation(ctx);
        }
    }

    [Fact] // TC-17, BR-01
    public async Task Asset_number_is_unique()
    {
        await using var ctx = db.CreateContext();
        var cat = NewCategory("لوحات", "Signs");
        ctx.Categories.Add(cat);
        await ctx.SaveChangesAsync();
        ctx.Assets.Add(NewAsset(cat.Id, "GA-900001"));
        await ctx.SaveChangesAsync();
        ctx.Assets.Add(NewAsset(cat.Id, "GA-900001"));
        await AssertUniqueViolation(ctx);
    }

    [Fact] // TC-17, BR-02
    public async Task Status_outside_the_list_is_refused_by_the_database()
    {
        await using var ctx = db.CreateContext();
        var cat = NewCategory("أشجار", "Trees");
        ctx.Categories.Add(cat);
        await ctx.SaveChangesAsync();

        var ex = await Assert.ThrowsAsync<SqliteException>(() => ctx.Database.ExecuteSqlRawAsync(
            "INSERT INTO assets (asset_number, name, name_key, category_id, status, latitude, longitude, registration_date, is_archived, created_at_utc, updated_at_utc) " +
            "VALUES ('GA-900100', 'x', 'x', {0}, 'BROKEN', 24.7, 46.7, '2026-12-13', 0, '2026-12-13 08:00:00', '2026-12-13 08:00:00')", cat.Id));
        Assert.Contains("CHECK", ex.Message, StringComparison.OrdinalIgnoreCase);
    }

    [Fact] // TC-17, BR-11
    public async Task Category_in_use_cannot_be_deleted()
    {
        await using var ctx = db.CreateContext();
        var cat = NewCategory("حاويات", "Containers");
        ctx.Categories.Add(cat);
        await ctx.SaveChangesAsync();
        ctx.Assets.Add(NewAsset(cat.Id, "GA-900200"));
        await ctx.SaveChangesAsync();

        var ex = await Assert.ThrowsAsync<SqliteException>(() =>
            ctx.Database.ExecuteSqlRawAsync("DELETE FROM categories WHERE id = {0}", cat.Id));
        Assert.Contains("FOREIGN KEY", ex.Message, StringComparison.OrdinalIgnoreCase);
    }

    private static async Task AssertUniqueViolation(DbContext ctx)
    {
        var ex = await Assert.ThrowsAsync<DbUpdateException>(() => ctx.SaveChangesAsync());
        Assert.Contains("UNIQUE", ex.InnerException?.Message ?? "", StringComparison.OrdinalIgnoreCase);
    }

    private static User NewUser(string username, string key) => new()
    {
        FullName = "Test",
        Username = username,
        UsernameKey = key,
        PasswordHash = "x",
        Role = Role.Viewer,
        CreatedAtUtc = Now,
        UpdatedAtUtc = Now,
    };

    private static Category NewCategory(string ar, string en) => new()
    {
        NameAr = ar,
        NameEn = en,
        NameArKey = ar,
        NameEnKey = en.ToLowerInvariant(),
        CreatedAtUtc = Now,
        UpdatedAtUtc = Now,
    };

    private static Asset NewAsset(int categoryId, string number) => new()
    {
        AssetNumber = number,
        Name = "Light 1",
        NameKey = "light 1",
        CategoryId = categoryId,
        Status = AssetStatus.Good,
        Latitude = 24.713552,
        Longitude = 46.675296,
        RegistrationDate = new DateOnly(2026, 12, 13),
        CreatedAtUtc = Now,
        UpdatedAtUtc = Now,
    };
}
