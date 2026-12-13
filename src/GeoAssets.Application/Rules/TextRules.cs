using System.Globalization;
using System.Text;

namespace GeoAssets.Application.Rules;

/// <summary>Text handling shared by all Features (BR-13, BR-22, TQ-06; technical-spec 5.1).</summary>
public static class TextRules
{
    /// <summary>Trims outer white space; blank text counts as missing (null).</summary>
    public static string? Clean(string? input)
    {
        var t = input?.Trim();
        return string.IsNullOrEmpty(t) ? null : t;
    }

    /// <summary>Length in Unicode code points (an emoji counts as one character).</summary>
    public static int Length(string text)
    {
        ArgumentNullException.ThrowIfNull(text);
        var n = 0;
        foreach (var _ in text.EnumerateRunes()) n++;
        return n;
    }

    public static bool FitsMax(string text, int max) => Length(text) <= max;

    /// <summary>Username key: trimmed, NFKC, lower case (invariant) — the same for "Admin", "admin" and "ADMIN" (BR-22).</summary>
    public static string UsernameKey(string username)
    {
        ArgumentNullException.ThrowIfNull(username);
#pragma warning disable CA1308 // the key is a comparison key, lower case by design (BR-22)
        return username.Trim().Normalize(NormalizationForm.FormKC).ToLower(CultureInfo.InvariantCulture);
#pragma warning restore CA1308
    }

    /// <summary>Category name key for uniqueness per language (BR-15): same rule as usernames ("trees" = "Trees").</summary>
    public static string NameKey(string name) => UsernameKey(name);
}
