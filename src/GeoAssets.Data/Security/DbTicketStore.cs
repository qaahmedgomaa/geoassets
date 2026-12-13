using System.Security.Claims;
using System.Security.Cryptography;
using GeoAssets.Application.Domain;
using Microsoft.AspNetCore.Authentication;
using Microsoft.AspNetCore.Authentication.Cookies;
using Microsoft.AspNetCore.WebUtilities;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.DependencyInjection;

namespace GeoAssets.Data.Security;

/// <summary>
/// Server-side session store (ADR-05): the cookie holds only a random key; the ticket is kept in <c>sessions</c>.
/// The idle check (DQ-07) is exact: a session not used for more than the idle time is deleted at its next use;
/// every use moves <c>last_seen_utc</c>. Logout and deactivation (DQ-06) delete rows, so the cookie stops working.
/// </summary>
public sealed class DbTicketStore(IServiceScopeFactory scopes, TimeProvider clock, TimeSpan idleTimeout) : ITicketStore
{
    private static readonly TimeSpan OuterLimit = TimeSpan.FromHours(8);

    public async Task<string> StoreAsync(AuthenticationTicket ticket)
    {
        ArgumentNullException.ThrowIfNull(ticket);
        var key = WebEncoders.Base64UrlEncode(RandomNumberGenerator.GetBytes(32));
        var now = Now();
        await using var scope = scopes.CreateAsyncScope();
        var db = scope.ServiceProvider.GetRequiredService<GeoAssetsDbContext>();
        db.Sessions.Add(new Session
        {
            Id = key,
            UserId = UserId(ticket),
            Ticket = TicketSerializer.Default.Serialize(Minimal(ticket)),
            LastSeenUtc = now,
            ExpiresUtc = Expires(ticket, now),
        });
        await db.SaveChangesAsync();
        return key;
    }

    public async Task RenewAsync(string key, AuthenticationTicket ticket)
    {
        ArgumentNullException.ThrowIfNull(ticket);
        var now = Now();
        var bytes = TicketSerializer.Default.Serialize(Minimal(ticket));
        await using var scope = scopes.CreateAsyncScope();
        var db = scope.ServiceProvider.GetRequiredService<GeoAssetsDbContext>();
        await db.Sessions.Where(s => s.Id == key).ExecuteUpdateAsync(u => u
            .SetProperty(s => s.Ticket, bytes)
            .SetProperty(s => s.ExpiresUtc, Expires(ticket, now))
            .SetProperty(s => s.LastSeenUtc, now));
    }

    public async Task<AuthenticationTicket?> RetrieveAsync(string key)
    {
        var now = Now();
        await using var scope = scopes.CreateAsyncScope();
        var db = scope.ServiceProvider.GetRequiredService<GeoAssetsDbContext>();
        var row = await db.Sessions.AsNoTracking().Where(s => s.Id == key)
            .Select(s => new { s.Ticket, s.LastSeenUtc, s.ExpiresUtc }).SingleOrDefaultAsync();
        if (row is null) return null;
        if (row.ExpiresUtc <= now || now - row.LastSeenUtc > idleTimeout)
        {
            await db.Sessions.Where(s => s.Id == key).ExecuteDeleteAsync();
            return null;
        }
        await db.Sessions.Where(s => s.Id == key).ExecuteUpdateAsync(u => u.SetProperty(s => s.LastSeenUtc, now));
        return TicketSerializer.Default.Deserialize(row.Ticket);
    }

    public async Task RemoveAsync(string key)
    {
        await using var scope = scopes.CreateAsyncScope();
        var db = scope.ServiceProvider.GetRequiredService<GeoAssetsDbContext>();
        await db.Sessions.Where(s => s.Id == key).ExecuteDeleteAsync();
    }

    /// <summary>Ends every session of a user (deactivation, DQ-06).</summary>
    public async Task RemoveByUserAsync(int userId)
    {
        await using var scope = scopes.CreateAsyncScope();
        var db = scope.ServiceProvider.GetRequiredService<GeoAssetsDbContext>();
        await db.Sessions.Where(s => s.UserId == userId).ExecuteDeleteAsync();
    }

    /// <summary>Deletes expired and idle rows (start-up and hourly).</summary>
    public async Task<int> DeleteExpiredAsync()
    {
        var now = Now();
        var idleBefore = now - idleTimeout;
        await using var scope = scopes.CreateAsyncScope();
        var db = scope.ServiceProvider.GetRequiredService<GeoAssetsDbContext>();
        return await db.Sessions.Where(s => s.ExpiresUtc <= now || s.LastSeenUtc < idleBefore).ExecuteDeleteAsync();
    }

    private DateTime Now() => clock.GetUtcNow().UtcDateTime;

    private static DateTime Expires(AuthenticationTicket ticket, DateTime now) =>
        ticket.Properties.ExpiresUtc?.UtcDateTime ?? now + OuterLimit;

    private static int UserId(AuthenticationTicket ticket) =>
        int.Parse(ticket.Principal.FindFirstValue(ClaimTypes.NameIdentifier)
                  ?? throw new InvalidOperationException("Ticket has no user ID"), System.Globalization.CultureInfo.InvariantCulture);

    /// <summary>Only the user ID and the role are kept in the ticket (no password, no personal data).</summary>
    private static AuthenticationTicket Minimal(AuthenticationTicket ticket)
    {
        var keep = ticket.Principal.Claims.Where(c => c.Type is ClaimTypes.NameIdentifier or ClaimTypes.Role).ToList();
        var identity = new ClaimsIdentity(keep, CookieAuthenticationDefaults.AuthenticationScheme);
        return new AuthenticationTicket(new ClaimsPrincipal(identity), ticket.Properties, ticket.AuthenticationScheme);
    }
}
