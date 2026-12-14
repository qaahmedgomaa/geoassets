using GeoAssets.Application.Domain;
using GeoAssets.Application.Rules;
using GeoAssets.Data;
using GeoAssets.Data.Security;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.DependencyInjection;

namespace GeoAssets.ApiTests;

/// <summary>Creates users with real password hashes directly in the test host's database.</summary>
public static class TestData
{
    public static async Task<int> AddUserAsync(ApiFactory f, string username, string password, Role role, bool active = true, string fullName = "Test User")
    {
        ArgumentNullException.ThrowIfNull(f);
        await using var scope = f.Services.CreateAsyncScope();
        var db = scope.ServiceProvider.GetRequiredService<GeoAssetsDbContext>();
        var now = DateTime.UtcNow;
        var user = new User
        {
            FullName = fullName,
            Username = username,
            UsernameKey = TextRules.UsernameKey(username),
            PasswordHash = new IdentityPasswordHasher().Hash(password),
            Role = role,
            IsActive = active,
            CreatedAtUtc = now,
            UpdatedAtUtc = now,
        };
        db.Users.Add(user);
        await db.SaveChangesAsync();
        return user.Id;
    }

    /// <summary>Adds an asset row directly (the assets API comes in T-16); used for BR-11 checks.</summary>
    public static async Task AddAssetAsync(ApiFactory f, int categoryId, bool archived = false)
    {
        ArgumentNullException.ThrowIfNull(f);
        await using var scope = f.Services.CreateAsyncScope();
        var db = scope.ServiceProvider.GetRequiredService<GeoAssetsDbContext>();
        var now = DateTime.UtcNow;
        var n = await db.Assets.CountAsync() + 1;
        db.Assets.Add(new Asset
        {
            AssetNumber = AssetNumber.Format(n),
            Name = "عمود إنارة",
            NameKey = "عمود انارة",
            CategoryId = categoryId,
            Status = AssetStatus.Good,
            Latitude = 24.713600,
            Longitude = 46.675300,
            RegistrationDate = new DateOnly(2026, 12, 13),
            IsArchived = archived,
            ArchivedAtUtc = archived ? now : null,
            CreatedAtUtc = now,
            UpdatedAtUtc = now,
        });
        await db.SaveChangesAsync();
    }

    /// <summary>Adds many asset rows at once (dashboard volumes, T-24). Locations spread so no two are within 10 m.</summary>
    public static async Task AddAssetsAsync(ApiFactory f, int categoryId, AssetStatus status, int count, bool archived = false)
    {
        ArgumentNullException.ThrowIfNull(f);
        await using var scope = f.Services.CreateAsyncScope();
        var db = scope.ServiceProvider.GetRequiredService<GeoAssetsDbContext>();
        var now = DateTime.UtcNow;
        var first = await db.Assets.CountAsync() + 1;
        for (var i = 0; i < count; i++)
        {
            var n = first + i;
            db.Assets.Add(new Asset
            {
                AssetNumber = AssetNumber.Format(n),
                Name = $"Asset {n}",
                NameKey = $"asset {n}",
                CategoryId = categoryId,
                Status = status,
                Latitude = 24.0 + (n * 0.001),
                Longitude = 46.675300,
                RegistrationDate = new DateOnly(2026, 12, 13),
                IsArchived = archived,
                ArchivedAtUtc = archived ? now : null,
                CreatedAtUtc = now,
                UpdatedAtUtc = now,
            });
        }
        await db.SaveChangesAsync();
    }

    /// <summary>Adds one asset row with a chosen name, date and status (list / search / filter tests, T-18).</summary>
    public static async Task<int> AddAssetAsync(ApiFactory f, int categoryId, string name, DateOnly date,
        AssetStatus status = AssetStatus.Good, bool archived = false)
    {
        ArgumentNullException.ThrowIfNull(f);
        await using var scope = f.Services.CreateAsyncScope();
        var db = scope.ServiceProvider.GetRequiredService<GeoAssetsDbContext>();
        var now = DateTime.UtcNow;
        var n = await db.Assets.CountAsync() + 1;
        var asset = new Asset
        {
            AssetNumber = AssetNumber.Format(n),
            Name = name,
            NameKey = TextRules.SearchKey(name),
            CategoryId = categoryId,
            Status = status,
            Latitude = 24.0 + (n * 0.001),
            Longitude = 46.675300,
            RegistrationDate = date,
            IsArchived = archived,
            ArchivedAtUtc = archived ? now : null,
            CreatedAtUtc = now,
            UpdatedAtUtc = now,
        };
        db.Assets.Add(asset);
        await db.SaveChangesAsync();
        return asset.Id;
    }
}
