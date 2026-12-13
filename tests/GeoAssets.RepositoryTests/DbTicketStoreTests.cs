using System.Security.Claims;
using GeoAssets.Application.Domain;
using GeoAssets.Data;
using GeoAssets.Data.Security;
using Microsoft.AspNetCore.Authentication;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Time.Testing;

namespace GeoAssets.RepositoryTests;

// TC-04 and the store part of TC-26 (T-05, Refs #19; ADR-05, DQ-06, DQ-07) on real SQLite.
public sealed class DbTicketStoreTests(SqliteDatabase db) : IClassFixture<SqliteDatabase>
{
    private readonly FakeTimeProvider _clock = new(new DateTimeOffset(2026, 12, 13, 8, 0, 0, TimeSpan.Zero));

    private DbTicketStore NewStore()
    {
        var services = new ServiceCollection()
            .AddDbContext<GeoAssetsDbContext>(o => o.UseGeoAssetsSqlite(db.ConnectionString))
            .BuildServiceProvider();
        return new DbTicketStore(services.GetRequiredService<IServiceScopeFactory>(), _clock, TimeSpan.FromMinutes(30));
    }

    private async Task<int> NewUserIdAsync()
    {
        await using var ctx = db.CreateContext();
        var now = _clock.GetUtcNow().UtcDateTime;
        var key = Guid.NewGuid().ToString("N");
        var user = new User { FullName = "T", Username = key, UsernameKey = key, PasswordHash = "x", Role = Role.Viewer, CreatedAtUtc = now, UpdatedAtUtc = now };
        ctx.Users.Add(user);
        await ctx.SaveChangesAsync();
        return user.Id;
    }

    private AuthenticationTicket Ticket(int userId) => new(
        new ClaimsPrincipal(new ClaimsIdentity([new Claim(ClaimTypes.NameIdentifier, userId.ToString(System.Globalization.CultureInfo.InvariantCulture)), new Claim(ClaimTypes.Role, "VIEWER")], "Cookies")),
        new AuthenticationProperties { ExpiresUtc = _clock.GetUtcNow().AddHours(8) }, "Cookies");

    [Fact]
    public async Task Store_retrieve_renew_remove()
    {
        var store = NewStore();
        var userId = await NewUserIdAsync();
        var key = await store.StoreAsync(Ticket(userId));

        Assert.True(key.Length >= 43);                                                 // 256-bit random key, Base64URL
        var back = await store.RetrieveAsync(key);
        Assert.Equal(userId.ToString(System.Globalization.CultureInfo.InvariantCulture), back!.Principal.FindFirstValue(ClaimTypes.NameIdentifier));

        await store.RenewAsync(key, Ticket(userId));
        Assert.NotNull(await store.RetrieveAsync(key));

        await store.RemoveAsync(key);
        Assert.Null(await store.RetrieveAsync(key));
    }

    [Fact]
    public async Task Ticket_holds_only_user_id_and_role()
    {
        var store = NewStore();
        var userId = await NewUserIdAsync();
        var key = await store.StoreAsync(Ticket(userId));

        var back = await store.RetrieveAsync(key);
        Assert.Equal(new[] { ClaimTypes.NameIdentifier, ClaimTypes.Role }.Order(StringComparer.Ordinal), back!.Principal.Claims.Select(c => c.Type).Order(StringComparer.Ordinal));
    }

    [Fact] // DQ-07: activity within 30 minutes keeps the session; 31 minutes of no activity ends it
    public async Task Idle_session_expires_after_30_minutes_and_activity_renews_it()
    {
        var store = NewStore();
        var key = await store.StoreAsync(Ticket(await NewUserIdAsync()));

        _clock.Advance(TimeSpan.FromMinutes(29));
        Assert.NotNull(await store.RetrieveAsync(key));      // activity at 29 min renews
        _clock.Advance(TimeSpan.FromMinutes(29));
        Assert.NotNull(await store.RetrieveAsync(key));      // 58 min after login, 29 min idle → still valid
        _clock.Advance(TimeSpan.FromMinutes(31));
        Assert.Null(await store.RetrieveAsync(key));         // 31 min idle → gone

        await using var ctx = db.CreateContext();
        Assert.False(await ctx.Sessions.AnyAsync(s => s.Id == key));   // and the row is deleted
    }

    [Fact]
    public async Task Expired_row_is_not_returned_and_is_deleted()
    {
        var store = NewStore();
        var userId = await NewUserIdAsync();
        var ticket = Ticket(userId);
        ticket.Properties.ExpiresUtc = _clock.GetUtcNow().AddMinutes(10);
        var key = await store.StoreAsync(ticket);

        _clock.Advance(TimeSpan.FromMinutes(5));
        Assert.NotNull(await store.RetrieveAsync(key));
        _clock.Advance(TimeSpan.FromMinutes(6));
        Assert.Null(await store.RetrieveAsync(key));
        await using var ctx = db.CreateContext();
        Assert.False(await ctx.Sessions.AnyAsync(s => s.Id == key));
    }

    [Fact] // DQ-06: deactivation ends all sessions of the user
    public async Task Remove_by_user_ends_all_sessions_of_that_user_only()
    {
        var store = NewStore();
        var a = await NewUserIdAsync();
        var b = await NewUserIdAsync();
        var a1 = await store.StoreAsync(Ticket(a));
        var a2 = await store.StoreAsync(Ticket(a));
        var b1 = await store.StoreAsync(Ticket(b));

        await store.RemoveByUserAsync(a);

        Assert.Null(await store.RetrieveAsync(a1));
        Assert.Null(await store.RetrieveAsync(a2));
        Assert.NotNull(await store.RetrieveAsync(b1));
    }

    [Fact]
    public async Task Delete_expired_removes_idle_and_expired_rows()
    {
        var store = NewStore();
        var userId = await NewUserIdAsync();
        var old = await store.StoreAsync(Ticket(userId));
        _clock.Advance(TimeSpan.FromMinutes(31));
        var fresh = await store.StoreAsync(Ticket(userId));

        var deleted = await store.DeleteExpiredAsync();

        Assert.True(deleted >= 1);
        await using var ctx = db.CreateContext();
        Assert.False(await ctx.Sessions.AnyAsync(s => s.Id == old));
        Assert.True(await ctx.Sessions.AnyAsync(s => s.Id == fresh));
    }
}
