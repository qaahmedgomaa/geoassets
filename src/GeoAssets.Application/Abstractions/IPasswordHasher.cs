namespace GeoAssets.Application.Abstractions;

public enum PasswordCheck { Failed, Success, SuccessRehashNeeded }

/// <summary>Password hashing port (ADR-05). Passwords are case-sensitive and never trimmed (BR-22).</summary>
public interface IPasswordHasher
{
    string Hash(string password);
    PasswordCheck Verify(string hash, string password);
}
