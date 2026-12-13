using GeoAssets.Application.Abstractions;
using Microsoft.AspNetCore.Identity;
using Microsoft.Extensions.Options;

namespace GeoAssets.Data.Security;

/// <summary>ASP.NET Core Identity PasswordHasher, format V3 (PBKDF2-HMAC-SHA512), 210,000 iterations (ADR-05, OWASP).</summary>
public sealed class IdentityPasswordHasher : IPasswordHasher
{
    public const int ProductionIterations = 210_000;
    private static readonly object User = new();
    private readonly PasswordHasher<object> _inner;

    public IdentityPasswordHasher() : this(ProductionIterations) { }

    /// <summary>Other iteration counts exist only to test the rehash path.</summary>
    public IdentityPasswordHasher(int iterations) =>
        _inner = new PasswordHasher<object>(Options.Create(new PasswordHasherOptions
        {
            CompatibilityMode = PasswordHasherCompatibilityMode.IdentityV3,
            IterationCount = iterations,
        }));

    public string Hash(string password) => _inner.HashPassword(User, password);

    public PasswordCheck Verify(string hash, string password)
    {
        try
        {
            return _inner.VerifyHashedPassword(User, hash, password) switch
            {
                PasswordVerificationResult.Success => PasswordCheck.Success,
                PasswordVerificationResult.SuccessRehashNeeded => PasswordCheck.SuccessRehashNeeded,
                _ => PasswordCheck.Failed,
            };
        }
        catch (FormatException)
        {
            return PasswordCheck.Failed;
        }
    }
}
