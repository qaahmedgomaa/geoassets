namespace GeoAssets.Application.Domain;

/// <summary>An account (F-01, F-02). Never deleted (BR-19).</summary>
public class User
{
    public int Id { get; set; }
    public string FullName { get; set; } = "";      // 1–100
    public string Username { get; set; } = "";      // as entered, trimmed (TQ-06), 1–50
    public string UsernameKey { get; set; } = "";   // NFKC + lower — unique (BR-22)
    public string PasswordHash { get; set; } = "";  // PBKDF2 (ADR-05)
    public Role Role { get; set; }
    public bool IsActive { get; set; } = true;
    public DateTime CreatedAtUtc { get; set; }
    public DateTime UpdatedAtUtc { get; set; }
}
