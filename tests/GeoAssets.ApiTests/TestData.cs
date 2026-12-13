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
}
