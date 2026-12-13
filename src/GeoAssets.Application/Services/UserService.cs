using GeoAssets.Application.Abstractions;
using GeoAssets.Application.Domain;
using GeoAssets.Application.Errors;
using GeoAssets.Application.Rules;

namespace GeoAssets.Application.Services;

/// <summary>Fields to change; null = unchanged (PATCH).</summary>
public sealed record UserChanges(string? FullName = null, string? Username = null, Role? Role = null, string? NewPassword = null);

/// <summary>
/// F-02 user management (REQ-USR-03 … 05). BR-17 (own role / own account) and BR-18 (at least one active Admin)
/// are checked and the change is saved in one transaction. On SQLite the transaction takes the write lock at
/// BEGIN (IMMEDIATE), so two Admins changing each other at the same time are handled one after the other (TC-32).
/// </summary>
public sealed class UserService(IUserRepository users, IUnitOfWork uow, IPasswordHasher hasher, TimeProvider clock)
{
    public Task<IReadOnlyList<User>> ListAsync(CancellationToken ct = default) => users.ListAsync(ct);

    public async Task<User> CreateAsync(string? fullName, string? username, string? password, Role? role, CancellationToken ct = default)
    {
        var errors = new List<FieldError>();
        var full = CheckFullName(fullName, errors, required: true);
        var name = CheckUsername(username, errors, required: true);
        CheckPassword(password, "password", errors, required: true);
        if (role is null) errors.Add(new FieldError("role", "MSG-01"));
        if (errors.Count > 0) throw new ValidationException(errors);

        await using var tx = await uow.BeginAsync(ct);
        if (await users.UsernameKeyTakenAsync(TextRules.UsernameKey(name!), null, ct))
            throw new ValidationException([new FieldError("username", "MSG-21")]);
        var now = clock.GetUtcNow().UtcDateTime;
        var user = new User
        {
            FullName = full!,
            Username = name!,
            UsernameKey = TextRules.UsernameKey(name!),
            PasswordHash = hasher.Hash(password!),
            Role = role!.Value,
            IsActive = true,
            CreatedAtUtc = now,
            UpdatedAtUtc = now,
        };
        await users.AddAsync(user, ct);
        await tx.CommitAsync(ct);
        return user;
    }

    public async Task<User> UpdateAsync(int actorId, int targetId, UserChanges changes, CancellationToken ct = default)
    {
        ArgumentNullException.ThrowIfNull(changes);
        var errors = new List<FieldError>();
        var full = changes.FullName is null ? null : CheckFullName(changes.FullName, errors, required: true);
        var name = changes.Username is null ? null : CheckUsername(changes.Username, errors, required: true);
        if (changes.NewPassword is not null) CheckPassword(changes.NewPassword, "newPassword", errors, required: true);
        if (errors.Count > 0) throw new ValidationException(errors);

        await using var tx = await uow.BeginAsync(ct);
        var user = await users.GetForUpdateAsync(targetId, ct) ?? throw new NotFoundException();
        if (changes.Role is { } newRole && newRole != user.Role)
        {
            if (targetId == actorId) throw new RuleException("MSG-23");                       // BR-17
            if (user.Role == Role.Admin && user.IsActive && await users.CountActiveAdminsExceptAsync(targetId, ct) == 0)
                throw new RuleException("MSG-24");                                             // BR-18
            user.Role = newRole;
        }
        if (name is not null)
        {
            var key = TextRules.UsernameKey(name);
            if (await users.UsernameKeyTakenAsync(key, targetId, ct)) throw new ValidationException([new FieldError("username", "MSG-21")]);
            user.Username = name;
            user.UsernameKey = key;
        }
        if (full is not null) user.FullName = full;
        if (changes.NewPassword is not null) user.PasswordHash = hasher.Hash(changes.NewPassword);
        user.UpdatedAtUtc = clock.GetUtcNow().UtcDateTime;
        await users.SaveAsync(ct);
        await tx.CommitAsync(ct);
        return user;
    }

    public async Task<User> DeactivateAsync(int actorId, int targetId, CancellationToken ct = default)
    {
        await using var tx = await uow.BeginAsync(ct);
        var user = await users.GetForUpdateAsync(targetId, ct) ?? throw new NotFoundException();
        if (targetId == actorId) throw new RuleException("MSG-23");                               // BR-17
        if (user.IsActive)
        {
            if (user.Role == Role.Admin && await users.CountActiveAdminsExceptAsync(targetId, ct) == 0)
                throw new RuleException("MSG-24");                                                 // BR-18
            user.IsActive = false;
            user.UpdatedAtUtc = clock.GetUtcNow().UtcDateTime;
            await users.SaveAsync(ct);
        }
        await users.DeleteSessionsAsync(targetId, ct);                                             // DQ-06
        await tx.CommitAsync(ct);
        return user;
    }

    public async Task<User> ReactivateAsync(int targetId, CancellationToken ct = default)
    {
        await using var tx = await uow.BeginAsync(ct);
        var user = await users.GetForUpdateAsync(targetId, ct) ?? throw new NotFoundException();
        if (!user.IsActive)
        {
            user.IsActive = true;
            user.UpdatedAtUtc = clock.GetUtcNow().UtcDateTime;
            await users.SaveAsync(ct);
        }
        await tx.CommitAsync(ct);
        return user;
    }

    private static string? CheckFullName(string? value, List<FieldError> errors, bool required) =>
        CheckText(value, "fullName", Limits.FullNameMax, errors, required);

    private static string? CheckUsername(string? value, List<FieldError> errors, bool required) =>
        CheckText(value, "username", Limits.UsernameMax, errors, required);

    private static string? CheckText(string? value, string field, int max, List<FieldError> errors, bool required)
    {
        var clean = TextRules.Clean(value);
        if (clean is null)
        {
            if (required) errors.Add(new FieldError(field, "MSG-01"));
            return null;
        }
        if (!TextRules.FitsMax(clean, max)) errors.Add(new FieldError(field, "MSG-02", new Dictionary<string, object> { ["n"] = max }));
        return clean;
    }

    private static void CheckPassword(string? value, string field, List<FieldError> errors, bool required)
    {
        if (string.IsNullOrEmpty(value)) { if (required) errors.Add(new FieldError(field, "MSG-01")); }
        else if (value.Length < Limits.PasswordMin) errors.Add(new FieldError(field, "MSG-22"));
        else if (value.Length > Limits.PasswordMax) errors.Add(new FieldError(field, "MSG-02", new Dictionary<string, object> { ["n"] = Limits.PasswordMax }));
    }
}
