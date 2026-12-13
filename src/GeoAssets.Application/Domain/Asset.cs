namespace GeoAssets.Application.Domain;

/// <summary>A field asset (F-04 … F-08).</summary>
public class Asset
{
    public int Id { get; set; }
    public string AssetNumber { get; set; } = "";   // GA-000001, unique, never updated (BR-01)
    public string Name { get; set; } = "";          // 1–100, may repeat (BR-20)
    public string NameKey { get; set; } = "";       // search key (BR-23)
    public int CategoryId { get; set; }
    public Category Category { get; set; } = null!; // FK RESTRICT (BR-11)
    public AssetStatus Status { get; set; }         // current only (BR-06)
    public double Latitude { get; set; }            // WGS 84, 6 decimals
    public double Longitude { get; set; }
    public string? Notes { get; set; }              // ≤ 1,000
    public Guid? ImageKey { get; set; }             // one image (BR-03)
    public ImageType? ImageType { get; set; }
    public DateOnly RegistrationDate { get; set; }  // Asia/Riyadh date at creation (BR-14)
    public bool IsArchived { get; set; }            // BR-04
    public DateTime? ArchivedAtUtc { get; set; }
    public DateTime CreatedAtUtc { get; set; }
    public DateTime UpdatedAtUtc { get; set; }
}
