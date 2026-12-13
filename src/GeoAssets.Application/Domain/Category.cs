namespace GeoAssets.Application.Domain;

/// <summary>Asset category (F-03). Names unique per language (BR-15).</summary>
public class Category
{
    public int Id { get; set; }
    public string NameAr { get; set; } = "";
    public string NameEn { get; set; } = "";
    public string NameArKey { get; set; } = "";
    public string NameEnKey { get; set; } = "";
    public DateTime CreatedAtUtc { get; set; }
    public DateTime UpdatedAtUtc { get; set; }
}
