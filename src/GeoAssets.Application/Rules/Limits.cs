namespace GeoAssets.Application.Rules;

/// <summary>Approved business limits as code constants (technical-spec 10: changing them changes an approved rule).</summary>
public static class Limits
{
    public const int UsernameMax = 50;        // data model 4.3
    public const int FullNameMax = 100;
    public const int PasswordMin = 8;         // approved (NFR-07)
    public const int PasswordMax = 128;       // technical (P-05)
    public const int CategoryNameMax = 50;
    public const int AssetNameMax = 100;      // BR-13
    public const int NotesMax = 1000;         // BR-13
}
