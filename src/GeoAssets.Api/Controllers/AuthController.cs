using System.Globalization;
using System.Security.Claims;
using GeoAssets.Api.Contracts;
using GeoAssets.Api.Errors;
using GeoAssets.Api.Security;
using GeoAssets.Application.Abstractions;
using GeoAssets.Application.Domain;
using GeoAssets.Application.Errors;
using GeoAssets.Application.Services;
using Microsoft.AspNetCore.Antiforgery;
using Microsoft.AspNetCore.Authentication;
using Microsoft.AspNetCore.Authentication.Cookies;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace GeoAssets.Api.Controllers;

/// <summary>F-01 sign-in and session (technical-spec 5.2).</summary>
[ApiController]
[Route("api/auth")]
public sealed class AuthController(AuthService auth, IUserRepository users, IAntiforgery antiforgery, ILoggerFactory loggers) : ControllerBase
{
    private readonly ILogger _security = loggers.CreateLogger(SecurityLog.Category);

    [HttpPost("login")]
    [AllowAnonymous]
    [IgnoreAntiforgeryToken] // protected by the Origin check (ADR-05)
    public async Task<IActionResult> Login([FromBody] LoginRequest request, CancellationToken ct)
    {
        ArgumentNullException.ThrowIfNull(request);
        var errors = new List<FieldError>();
        if (string.IsNullOrWhiteSpace(request.Username)) errors.Add(new FieldError("username", "MSG-01"));
        if (string.IsNullOrEmpty(request.Password)) errors.Add(new FieldError("password", "MSG-01"));
        if (errors.Count > 0) throw new ValidationException(errors);

        var result = await auth.LoginAsync(request.Username!, request.Password!, ct);
        var ip = HttpContext.Connection.RemoteIpAddress?.ToString();
        if (result.Outcome != LoginOutcome.Success)
        {
            SecurityLog.LoginFailed(_security, result.UsernameKey, ip, result.Outcome.ToString());
            return new ObjectResult(new { error = new { type = "login", code = result.Outcome == LoginOutcome.Inactive ? "MSG-04" : "MSG-03" } })
            { StatusCode = StatusCodes.Status401Unauthorized };
        }

        var user = result.User!;
        // A new session key at every login (no fixation): the old session row is removed, then the login handler
        // stores a new one (AuthSetup.LoginScheme).
        await HttpContext.SignOutAsync(CookieAuthenticationDefaults.AuthenticationScheme);
        var principal = Principal(user);
        await HttpContext.SignInAsync(AuthSetup.LoginScheme, principal);
        HttpContext.User = principal; // the CSRF token is bound to the new principal (ADR-05)
        SecurityLog.LoginSucceeded(_security, user.Id, user.UsernameKey, ip);
        return Ok(new SessionResponse(ToDto(user), antiforgery.GetAndStoreTokens(HttpContext).RequestToken!));
    }

    [HttpPost("logout")]
    [Authorize(Roles = "ADMIN,VIEWER")]
    public async Task<IActionResult> Logout()
    {
        SecurityLog.LoggedOut(_security, User.FindFirstValue(ClaimTypes.NameIdentifier));
        await HttpContext.SignOutAsync(CookieAuthenticationDefaults.AuthenticationScheme); // session row deleted
        return NoContent();
    }

    [HttpGet("me")]
    [Authorize(Roles = "ADMIN,VIEWER")]
    public async Task<IActionResult> Me(CancellationToken ct)
    {
        var id = int.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier)!, CultureInfo.InvariantCulture);
        var user = await users.GetByIdAsync(id, ct);
        if (user is null || !user.IsActive)
            return new ObjectResult(new { error = new { type = "auth", code = "MSG-05" } }) { StatusCode = StatusCodes.Status401Unauthorized };
        return Ok(new SessionResponse(ToDto(user), antiforgery.GetAndStoreTokens(HttpContext).RequestToken!));
    }

    public static string RoleText(Role role) => role == Role.Admin ? "ADMIN" : "VIEWER";

    private static UserDto ToDto(User u) => new(u.Id, u.FullName, u.Username, RoleText(u.Role));

    private static ClaimsPrincipal Principal(User u) => new(new ClaimsIdentity(
        [new Claim(ClaimTypes.NameIdentifier, u.Id.ToString(CultureInfo.InvariantCulture)), new Claim(ClaimTypes.Role, RoleText(u.Role))],
        CookieAuthenticationDefaults.AuthenticationScheme));
}
