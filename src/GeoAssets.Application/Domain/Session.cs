namespace GeoAssets.Application.Domain;

/// <summary>Server-side session ticket (ADR-05, DQ-06, DQ-07).</summary>
public class Session
{
    public string Id { get; set; } = "";            // random 256-bit key (Base64URL)
    public int UserId { get; set; }
    public User User { get; set; } = null!;
    public byte[] Ticket { get; set; } = [];        // serialized auth ticket (user ID + role claim only)
    public DateTime LastSeenUtc { get; set; }
    public DateTime ExpiresUtc { get; set; }
}
