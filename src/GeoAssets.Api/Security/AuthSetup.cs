using System.Globalization;
using System.Runtime.InteropServices;
using System.Security.Claims;
using GeoAssets.Api.Errors;
using GeoAssets.Data;
using GeoAssets.Data.Security;
using Microsoft.AspNetCore.Authentication;
using Microsoft.AspNetCore.Authentication.Cookies;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.DataProtection;
using Microsoft.EntityFrameworkCore;

namespace GeoAssets.Api.Security;

/// <summary>Cookie authentication + server-side sessions, roles, antiforgery, Data Protection (ADR-05).</summary>
public static class AuthSetup
{
    public const string CookieName = "ga_sid";

    /// <summary>
    /// Second cookie handler used only to sign in at login. ASP.NET Core keeps the session key of the request's own
    /// handler after sign-out and would reuse it at sign-in; a separate handler always stores a NEW key (no fixation).
    /// Both handlers read and write the same cookie format.
    /// </summary>
    public const string LoginScheme = "Cookies.Login";
    public const string CsrfHeader = "X-CSRF-TOKEN";

    public static IServiceCollection AddGeoAssetsAuth(this IServiceCollection services, IConfiguration config, string dataDir)
    {
        var idle = TimeSpan.FromMinutes(config.GetValue("Session:IdleTimeoutMinutes", 30));   // DQ-07
        var https = config.GetValue("Https:Enabled", false);

        services.AddSingleton(sp => new DbTicketStore(sp.GetRequiredService<IServiceScopeFactory>(), sp.GetRequiredService<TimeProvider>(), idle));

        var keys = services.AddDataProtection().SetApplicationName("GeoAssets")
            .PersistKeysToFileSystem(Directory.CreateDirectory(Path.Combine(dataDir, "keys")));
        if (RuntimeInformation.IsOSPlatform(OSPlatform.Windows)) keys.ProtectKeysWithDpapi();

        services.AddAuthentication(CookieAuthenticationDefaults.AuthenticationScheme)
            .AddCookie(CookieAuthenticationDefaults.AuthenticationScheme, _ => { })
            .AddCookie(LoginScheme, _ => { });
        foreach (var scheme in new[] { CookieAuthenticationDefaults.AuthenticationScheme, LoginScheme })
        {
            services.AddOptions<CookieAuthenticationOptions>(scheme)
            .Configure<DbTicketStore, IDataProtectionProvider>((o, store, dp) =>
            {
                o.TicketDataFormat = new TicketDataFormat(dp.CreateProtector("GeoAssets.SessionCookie.v1"));
                o.Cookie.Name = CookieName;
                o.Cookie.HttpOnly = true;
                o.Cookie.SameSite = SameSiteMode.Lax;
                o.Cookie.SecurePolicy = https ? CookieSecurePolicy.Always : CookieSecurePolicy.SameAsRequest;
                o.ExpireTimeSpan = TimeSpan.FromHours(8);   // outer limit only; the idle check is in the store
                o.SlidingExpiration = true;
                o.SessionStore = store;
                o.Events = new CookieAuthenticationEvents
                {
                    OnValidatePrincipal = ValidateAgainstDatabaseAsync,
                    OnRedirectToLogin = c => ErrorEnvelope.WriteAsync(c.HttpContext, StatusCodes.Status401Unauthorized, new { type = "auth", code = "MSG-05" }),
                    OnRedirectToAccessDenied = c => ErrorEnvelope.WriteAsync(c.HttpContext, StatusCodes.Status403Forbidden, new { type = "forbidden", code = "MSG-17" }),
                };
            });
        }

        // A forgotten attribute is never public (fallback = authenticated user); the start-up check also refuses it (TC-21).
        services.AddAuthorizationBuilder()
            .SetFallbackPolicy(new AuthorizationPolicyBuilder().RequireAuthenticatedUser().Build());

        services.AddAntiforgery(o =>
        {
            o.HeaderName = CsrfHeader;
            o.Cookie.Name = "ga_csrf";
            o.Cookie.SameSite = SameSiteMode.Strict;
            o.Cookie.SecurePolicy = https ? CookieSecurePolicy.Always : CookieSecurePolicy.SameAsRequest;
        });

        services.AddHostedService<SessionCleanupService>();
        return services;
    }

    /// <summary>
    /// Every request: reload the user (DQ-06 inactive → 401; TQ-03 role from the database). The ticket keeps only
    /// the user ID and the role claim.
    /// </summary>
    private static async Task ValidateAgainstDatabaseAsync(CookieValidatePrincipalContext context)
    {
        var idText = context.Principal?.FindFirstValue(ClaimTypes.NameIdentifier);
        if (!int.TryParse(idText, NumberStyles.None, CultureInfo.InvariantCulture, out var userId))
        {
            context.RejectPrincipal();
            return;
        }
        var db = context.HttpContext.RequestServices.GetRequiredService<GeoAssetsDbContext>();
        var user = await db.Users.AsNoTracking().Where(u => u.Id == userId)
            .Select(u => new { u.IsActive, u.Role }).SingleOrDefaultAsync();
        if (user is null || !user.IsActive)
        {
            context.RejectPrincipal();
            await context.HttpContext.RequestServices.GetRequiredService<DbTicketStore>().RemoveByUserAsync(userId);
            return;
        }
        var role = user.Role == Application.Domain.Role.Admin ? "ADMIN" : "VIEWER";
        if (context.Principal!.FindFirstValue(ClaimTypes.Role) != role)
        {
            var identity = new ClaimsIdentity(
                [new Claim(ClaimTypes.NameIdentifier, idText!), new Claim(ClaimTypes.Role, role)],
                CookieAuthenticationDefaults.AuthenticationScheme);
            context.ReplacePrincipal(new ClaimsPrincipal(identity));
            context.ShouldRenew = true;
        }
    }
}
