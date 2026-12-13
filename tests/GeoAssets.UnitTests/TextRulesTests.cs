using GeoAssets.Application.Rules;

namespace GeoAssets.UnitTests;

// TC-01 (BR-22, TQ-06) and TC-02 (BR-13) — T-04, Refs #18.
public sealed class TextRulesTests
{
    [Theory]
    [InlineData("Admin")]
    [InlineData("admin")]
    [InlineData("ADMIN")]
    [InlineData(" admin ")]
    [InlineData("\tAdMiN\n")]
    public void Username_key_ignores_letter_case_and_outer_spaces(string username) =>
        Assert.Equal("admin", TextRules.UsernameKey(username));

    [Fact]
    public void Username_key_keeps_arabic_letters_unchanged() =>
        Assert.Equal("أحمد_المالكي", TextRules.UsernameKey(" أحمد_المالكي "));

    [Fact]
    public void Username_key_applies_nfkc_so_full_width_letters_match() =>
        Assert.Equal("admin", TextRules.UsernameKey("ＡＤＭＩＮ"));

    [Theory]
    [InlineData("  Light 1  ", "Light 1")]
    [InlineData("عمود إنارة", "عمود إنارة")]
    public void Clean_trims_outer_spaces(string input, string expected) =>
        Assert.Equal(expected, TextRules.Clean(input));

    [Theory]
    [InlineData(null)]
    [InlineData("")]
    [InlineData("   ")]
    [InlineData("\t\n")]
    public void Blank_text_is_missing(string? input) => Assert.Null(TextRules.Clean(input));

    [Theory]
    [InlineData("abc", 3)]
    [InlineData("عمود", 4)]
    [InlineData("😀", 1)]          // one emoji = one code point (two UTF-16 units)
    [InlineData("a😀b", 3)]
    public void Length_is_counted_in_code_points(string input, int expected) =>
        Assert.Equal(expected, TextRules.Length(input));

    [Fact]
    public void Limits_match_the_approved_rules()
    {
        Assert.Equal(50, Limits.UsernameMax);
        Assert.Equal(100, Limits.FullNameMax);
        Assert.Equal(100, Limits.AssetNameMax);
        Assert.Equal(1000, Limits.NotesMax);
        Assert.Equal(50, Limits.CategoryNameMax);
        Assert.Equal(8, Limits.PasswordMin);
    }

    [Fact]
    public void Boundary_pairs_limit_and_limit_plus_one()
    {
        Assert.True(TextRules.FitsMax(new string('ب', 100), Limits.AssetNameMax));
        Assert.False(TextRules.FitsMax(new string('ب', 101), Limits.AssetNameMax));
        Assert.True(TextRules.FitsMax(string.Concat(Enumerable.Repeat("😀", 1000)), Limits.NotesMax));
        Assert.False(TextRules.FitsMax(string.Concat(Enumerable.Repeat("😀", 1001)), Limits.NotesMax));
    }
}
