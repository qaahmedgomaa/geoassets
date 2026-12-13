using GeoAssets.Application.Domain;
using GeoAssets.Application.Rules;
using GeoAssets.Data;
using GeoAssets.Data.Security;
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
}
