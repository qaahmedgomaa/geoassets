using System.Security.Claims;
using GeoAssets.Application.Domain;
using GeoAssets.Data;
using Microsoft.AspNetCore.Antiforgery;
using Microsoft.AspNetCore.Authentication;
using Microsoft.AspNetCore.Authentication.Cookies;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace GeoAssets.ApiTests;

/// <summary>Endpoints that exist only in the test host (added as an application part).</summary>
[ApiController]
[Route("api/test")]
public sealed class TestOnlyController(GeoAssetsDbContext db, IAntiforgery antiforgery) : ControllerBase
{
    [HttpGet("throw")]
    [AllowAnonymous]
    public IActionResult Throw() => throw new InvalidOperationException("secret detail: SELECT * FROM users");

    [HttpPost("echo")]
    [AllowAnonymous]
    [IgnoreAntiforgeryToken] // used by the Origin tests only (TC-28 Origin part)
    public IActionResult Echo() => Ok(new { ok = true });

    public sealed record BodyDto(string Name);

    [HttpPost("body")]
    [AllowAnonymous]
    public IActionResult Body([FromBody] BodyDto dto) => Ok(dto);

    /// <summary>Creates a user with the role and signs in as that user (stands in for login until T-06).</summary>
    [HttpPost("signin")]
    [AllowAnonymous]
    [IgnoreAntiforgeryToken]
    public async Task<IActionResult> SignIn([FromQuery] string role)
    {
        var now = DateTime.UtcNow;
        var key = Guid.NewGuid().ToString("N");
        var user = new User { FullName = "Test", Username = key, UsernameKey = key, PasswordHash = "x", Role = role == "ADMIN" ? Role.Admin : Role.Viewer, CreatedAtUtc = now, UpdatedAtUtc = now };
        db.Users.Add(user);
        await db.SaveChangesAsync();
        var id = new ClaimsIdentity([new Claim(ClaimTypes.NameIdentifier, user.Id.ToString(System.Globalization.CultureInfo.InvariantCulture)), new Claim(ClaimTypes.Role, role)],
            CookieAuthenticationDefaults.AuthenticationScheme);
        await HttpContext.SignInAsync(CookieAuthenticationDefaults.AuthenticationScheme, new ClaimsPrincipal(id));
        return Ok(new { userId = user.Id });
    }

    [HttpPost("users/{id:int}/deactivate")]
    [AllowAnonymous]
    [IgnoreAntiforgeryToken]
    public async Task<IActionResult> Deactivate(int id)
    {
        await db.Users.Where(u => u.Id == id).ExecuteUpdateAsync(s => s.SetProperty(u => u.IsActive, false));
        return Ok();
    }

    [HttpPost("users/{id:int}/role/{role}")]
    [AllowAnonymous]
    [IgnoreAntiforgeryToken]
    public async Task<IActionResult> SetRole(int id, string role)
    {
        var r = role == "ADMIN" ? Role.Admin : Role.Viewer;
        await db.Users.Where(u => u.Id == id).ExecuteUpdateAsync(s => s.SetProperty(u => u.Role, r));
        return Ok();
    }

    [HttpGet("csrf")]
    [Authorize(Roles = "ADMIN,VIEWER")]
    public IActionResult Csrf() => Ok(new { csrfToken = antiforgery.GetAndStoreTokens(HttpContext).RequestToken });

    [HttpGet("viewer")]
    [Authorize(Roles = "ADMIN,VIEWER")]
    public IActionResult ViewerOrAdmin() => Ok(new { role = User.FindFirstValue(ClaimTypes.Role) });

    [HttpGet("admin")]
    [Authorize(Roles = "ADMIN")]
    public IActionResult AdminOnly() => Ok();

    [HttpPost("admin-write")]
    [Authorize(Roles = "ADMIN")]
    public IActionResult AdminWrite() => Ok();
}

/// <summary>Only used by TC-21: an action with neither roles nor [AllowAnonymous] must stop start-up.</summary>
[ApiController]
[Route("api/test-no-roles")]
public sealed class NoRolesController : ControllerBase
{
    [HttpGet]
    public IActionResult Get() => Ok();
}
