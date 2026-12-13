using GeoAssets.Application.Abstractions;
using GeoAssets.Application.Domain;
using GeoAssets.Application.Errors;
using GeoAssets.Application.Rules;

namespace GeoAssets.Application.Services;

public enum LoginOutcome { Success, WrongCredentials, Inactive }

public sealed record LoginResult(LoginOutcome Outcome, User? User, string UsernameKey);

/// <summary>Sign-in rules (F-01: REQ-USR-01, BR-19, BR-22; ADR-05) and the first Admin (`setup`, ADR-09).</summary>
public sealed class AuthService(IUserRepository users, IPasswordHasher hasher, TimeProvider clock)
{
    // Hash checked for unknown usernames so the answer takes the same time (ADR-05).
    private readonly Lazy<string> _dummyHash = new(() => hasher.Hash(Guid.NewGuid().ToString()));

    /// <summary>
    /// Unknown user and wrong password give the same result (MSG-03). An inactive user gets MSG-04 only with the
    /// correct password, so the inactive state is never shown to someone who does not know the password.
    /// </summary>
    public async Task<LoginResult> LoginAsync(string username, string password, CancellationToken ct = default)
    {
        ArgumentNullException.ThrowIfNull(username);
        ArgumentNullException.ThrowIfNull(password);
        var key = TextRules.UsernameKey(username);
        var user = TextRules.Length(key) <= Limits.UsernameMax && password.Length <= Limits.PasswordMax * 2
            ? await users.FindByUsernameKeyAsync(key, ct)
            : null;
        if (user is null)
        {
            hasher.Verify(_dummyHash.Value, password);
            return new LoginResult(LoginOutcome.WrongCredentials, null, key);
        }
        var check = hasher.Verify(user.PasswordHash, password);
        if (check == PasswordCheck.Failed) return new LoginResult(LoginOutcome.WrongCredentials, null, key);
        if (!user.IsActive) return new LoginResult(LoginOutcome.Inactive, null, key);
        if (check == PasswordCheck.SuccessRehashNeeded)
        {
            await users.UpdatePasswordHashAsync(user.Id, hasher.Hash(password), ct);
        }
        return new LoginResult(LoginOutcome.Success, user, key);
    }

    /// <summary>Creates the first Admin; refused when an Admin already exists.</summary>
    public async Task<User> CreateFirstAdminAsync(string username, string fullName, string password, CancellationToken ct = default)
    {
        var errors = new List<FieldError>();
        var name = TextRules.Clean(username);
        var full = TextRules.Clean(fullName);
        if (name is null) errors.Add(new FieldError("username", "MSG-01"));
        else if (!TextRules.FitsMax(name, Limits.UsernameMax)) errors.Add(new FieldError("username", "MSG-02", new Dictionary<string, object> { ["n"] = Limits.UsernameMax }));
        if (full is null) errors.Add(new FieldError("fullName", "MSG-01"));
        else if (!TextRules.FitsMax(full, Limits.FullNameMax)) errors.Add(new FieldError("fullName", "MSG-02", new Dictionary<string, object> { ["n"] = Limits.FullNameMax }));
        if (string.IsNullOrEmpty(password)) errors.Add(new FieldError("password", "MSG-01"));
        else if (password.Length < Limits.PasswordMin) errors.Add(new FieldError("password", "MSG-22"));
        else if (password.Length > Limits.PasswordMax) errors.Add(new FieldError("password", "MSG-02", new Dictionary<string, object> { ["n"] = Limits.PasswordMax }));
        if (errors.Count > 0) throw new ValidationException(errors);

        if (await users.AnyAdminAsync(ct)) throw new RuleException("SETUP-ADMIN-EXISTS");

        var now = clock.GetUtcNow().UtcDateTime;
        var user = new User
        {
            Username = name!,
            UsernameKey = TextRules.UsernameKey(name!),
            FullName = full!,
            PasswordHash = hasher.Hash(password),
            Role = Role.Admin,
            IsActive = true,
            CreatedAtUtc = now,
            UpdatedAtUtc = now,
        };
        await users.AddAsync(user, ct);
        return user;
    }
}
