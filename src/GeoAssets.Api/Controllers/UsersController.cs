using System.Globalization;
using System.Security.Claims;
using GeoAssets.Api.Contracts;
using GeoAssets.Api.Security;
using GeoAssets.Application.Domain;
using GeoAssets.Application.Errors;
using GeoAssets.Application.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace GeoAssets.Api.Controllers;

/// <summary>F-02 user management, Admin only (technical-spec 5.3). No delete route (BR-19), no sign-up (BR-10).</summary>
[ApiController]
[Route("api/users")]
[Authorize(Roles = "ADMIN")]
public sealed class UsersController(UserService service, ILoggerFactory loggers) : ControllerBase
{
    private readonly ILogger _security = loggers.CreateLogger(SecurityLog.Category);

    private int ActorId => int.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier)!, CultureInfo.InvariantCulture);

    [HttpGet]
    public async Task<IActionResult> List(CancellationToken ct) => Ok((await service.ListAsync(ct)).Select(ToDto));

    [HttpPost]
    public async Task<IActionResult> Create([FromBody] CreateUserRequest request, CancellationToken ct)
    {
        ArgumentNullException.ThrowIfNull(request);
        var user = await service.CreateAsync(request.FullName, request.Username, request.Password, ParseRole(request.Role, required: true), ct);
        SecurityLog.UserChanged(_security, user.Id, "created", ActorId);
        return StatusCode(StatusCodes.Status201Created, ToDto(user));
    }

    [HttpPatch("{id:int}")]
    public async Task<IActionResult> Update(int id, [FromBody] UpdateUserRequest request, CancellationToken ct)
    {
        ArgumentNullException.ThrowIfNull(request);
        var role = ParseRole(request.Role, required: false);
        var user = await service.UpdateAsync(ActorId, id, new UserChanges(request.FullName, request.Username, role, request.NewPassword), ct);
        if (role is not null) SecurityLog.UserChanged(_security, id, "role " + AuthController.RoleText(user.Role), ActorId);
        return Ok(ToDto(user));
    }

    [HttpPost("{id:int}/deactivate")]
    public async Task<IActionResult> Deactivate(int id, CancellationToken ct)
    {
        var user = await service.DeactivateAsync(ActorId, id, ct);
        SecurityLog.UserChanged(_security, id, "deactivated", ActorId);
        return Ok(ToDto(user));
    }

    [HttpPost("{id:int}/reactivate")]
    public async Task<IActionResult> Reactivate(int id, CancellationToken ct)
    {
        var user = await service.ReactivateAsync(id, ct);
        SecurityLog.UserChanged(_security, id, "reactivated", ActorId);
        return Ok(ToDto(user));
    }

    private static Role? ParseRole(string? value, bool required) => value switch
    {
        "ADMIN" => Role.Admin,
        "VIEWER" => Role.Viewer,
        null when !required => null,
        _ => throw new ValidationException([new FieldError("role", "MSG-01")]),
    };

    private static UserListItem ToDto(User u) => new(u.Id, u.FullName, u.Username, AuthController.RoleText(u.Role), u.IsActive);
}
