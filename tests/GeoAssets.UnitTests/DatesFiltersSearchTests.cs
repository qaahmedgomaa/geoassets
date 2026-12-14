using GeoAssets.Application.Domain;
using GeoAssets.Application.Errors;
using GeoAssets.Application.Rules;
using Microsoft.Extensions.Time.Testing;

namespace GeoAssets.UnitTests;

// T-15 (Refs #25): TC-10, TC-11 (server part), TC-89 — BR-14, NFR-04, REQ-AST-08, REQ-AST-09, BR-23.
public sealed class DatesFiltersSearchTests
{
    [Theory] // TC-10: the registration date is the Asia/Riyadh calendar day (UTC+3)
    [InlineData("2026-12-13T20:59:59Z", "2026-12-13")]
    [InlineData("2026-12-13T21:00:00Z", "2026-12-14")]
    [InlineData("2026-12-13T21:30:00Z", "2026-12-14")]
    [InlineData("2026-12-31T22:00:00Z", "2027-01-01")]
    public void Riyadh_date_moves_to_the_next_day_at_21_00_UTC(string utc, string expected)
    {
        var clock = new FakeTimeProvider(DateTimeOffset.Parse(utc, System.Globalization.CultureInfo.InvariantCulture));
        Assert.Equal(DateOnly.Parse(expected, System.Globalization.CultureInfo.InvariantCulture), RiyadhDate.Today(clock));
    }

    [Fact] // TC-11: API dates are YYYY-MM-DD, strict; from ≤ to
    public void Filter_dates_are_strict_iso_and_from_must_not_be_after_to()
    {
        var f = AssetFilter.Parse(null, null, null, "2026-11-01", "2026-11-30");
        Assert.Equal(new DateOnly(2026, 11, 1), f.From);
        Assert.Equal(new DateOnly(2026, 11, 30), f.To);
        Assert.Equal(f.From, AssetFilter.Parse(null, null, null, "2026-11-01", "2026-11-01").To); // from = to allowed

        foreach (var bad in new[] { "2026-02-31", "26-1-1", "2026-1-1", "01/11/2026", "2026-13-01", "x" })
        {
            var ex = Assert.Throws<ValidationException>(() => AssetFilter.Parse(null, null, null, bad, null));
            Assert.Equal(("from", "MSG-39"), (ex.Fields[0].Field, ex.Fields[0].Code));
        }
        var range = Assert.Throws<ValidationException>(() => AssetFilter.Parse(null, null, null, "2026-12-01", "2026-11-30"));
        Assert.Equal(("from", "MSG-15"), (range.Fields[0].Field, range.Fields[0].Code));
    }

    [Fact]
    public void Filter_status_category_and_q_rules()
    {
        var f = AssetFilter.Parse("  Palm  ", "3", "NEEDS_MAINTENANCE", null, null);
        Assert.Equal("Palm", f.Q);
        Assert.Equal(3, f.CategoryId);
        Assert.Equal(AssetStatus.NeedsMaintenance, f.Status);
        Assert.Null(AssetFilter.Parse("   ", null, null, null, null).Q); // blank search = no search
        Assert.Equal("MSG-02", Assert.Throws<ValidationException>(() => AssetFilter.Parse(new string('a', 101), null, null, null, null)).Fields[0].Code);
        Assert.Throws<ValidationException>(() => AssetFilter.Parse(null, null, "BROKEN", null, null));
        Assert.Throws<ValidationException>(() => AssetFilter.Parse(null, "abc", null, null, null));
    }

    [Theory] // TC-89 (BR-23; tatweel per Q-23 proposed default)
    [InlineData("أشجار", "اشجار")]
    [InlineData("إنارة", "انارة")]
    [InlineData("آبار", "ابار")]
    [InlineData("ٱلحديقة", "الحديقه")]
    [InlineData("حديقة", "حديقه")]
    [InlineData("مبنى", "مبني")]
    [InlineData("شَجَرَة", "شجرة")]
    [InlineData("شـــجرة", "شجرة")]
    [InlineData("Light Pole 12", "light pole 12")]
    public void Search_key_ignores_arabic_variants_diacritics_tatweel_and_latin_case(string stored, string typed) =>
        Assert.Equal(TextRules.SearchKey(stored), TextRules.SearchKey(typed));

    [Fact]
    public void Search_key_keeps_different_words_different() =>
        Assert.NotEqual(TextRules.SearchKey("شجرة"), TextRules.SearchKey("شجر"));
}
