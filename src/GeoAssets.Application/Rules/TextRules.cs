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

    /// <summary>
    /// Search key for asset names and the search text (BR-23, TQ-11): trimmed, NFKC, lower case (invariant),
    /// Arabic diacritics and tatweel removed (tatweel: Q-23 proposed default), أ إ آ ٱ → ا, ة → ه, ى → ي,
    /// spaces collapsed. Used for search only; the stored name is unchanged.
    /// </summary>
    public static string SearchKey(string text)
    {
        ArgumentNullException.ThrowIfNull(text);
        var source = text.Trim().Normalize(NormalizationForm.FormKC);
        var sb = new StringBuilder(source.Length);
        var space = false;
        foreach (var ch in source)
        {
            if (IsArabicMark(ch) || ch == '\u0640') continue;           // diacritics, Quranic marks, tatweel
            var c = ch switch
            {
                '\u0623' or '\u0625' or '\u0622' or '\u0671' => '\u0627', // أ إ آ ٱ → ا
                '\u0629' => '\u0647',                                       // ة → ه
                '\u0649' => '\u064A',                                       // ى → ي
                _ => char.ToLowerInvariant(ch),
            };
            if (char.IsWhiteSpace(c))
            {
                if (!space) sb.Append(' ');
                space = true;
                continue;
            }
            space = false;
            sb.Append(c);
        }
        return sb.ToString();
    }

    private static bool IsArabicMark(char c) =>
        c is >= '\u064B' and <= '\u065F' or '\u0670' or >= '\u06D6' and <= '\u06ED' or >= '\u0610' and <= '\u061A';
}
