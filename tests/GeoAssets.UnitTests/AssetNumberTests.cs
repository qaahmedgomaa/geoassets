using GeoAssets.Application.Rules;

namespace GeoAssets.UnitTests;

// TC-16 format part (T-02, Refs #16, BR-01, P-01): GA- + 6 digits.
public sealed class AssetNumberTests
{
    [Theory]
    [InlineData(1, "GA-000001")]
    [InlineData(42, "GA-000042")]
    [InlineData(999999, "GA-999999")]
    public void Formats_with_prefix_and_six_digits(int value, string expected) =>
        Assert.Equal(expected, AssetNumber.Format(value));

    [Theory]
    [InlineData(0)]
    [InlineData(-1)]
    public void Values_below_one_are_refused(int value) =>
        Assert.Throws<ArgumentOutOfRangeException>(() => AssetNumber.Format(value));
}
