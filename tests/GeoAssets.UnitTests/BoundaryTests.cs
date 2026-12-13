using GeoAssets.Data.Geo;

namespace GeoAssets.UnitTests;

// T-13 (Refs #23): TC-05, TC-06 — BR-16, DR-13, ADR-03 test points (latitude, longitude).
public sealed class BoundaryTests
{
    private static readonly NtsBoundary Boundary = NtsBoundary.LoadSaudiArabia();

    [Theory] // TC-05
    [InlineData(24.713600, 46.675300)] // Riyadh
    [InlineData(21.581000, 39.110000)] // Jeddah, corniche road (≈ 130 m inland; 39.108000 is ≈ 70 m in the sea in this file, R-04)
    [InlineData(26.420700, 50.088800)] // Dammam
    [InlineData(18.216400, 42.505300)] // Abha
    [InlineData(28.383500, 36.566200)] // Tabuk
    [InlineData(16.702200, 42.118600)] // Farasan Islands (Farasan town)
    public void Accepts_points_inside_Saudi_Arabia(double lat, double lon) => Assert.True(Boundary.Covers(lat, lon));

    [Theory] // TC-06
    [InlineData(31.945400, 35.928400)] // Amman (DR-13: the prototype rectangle accepted it)
    [InlineData(29.375900, 47.977400)] // Kuwait City
    [InlineData(26.228500, 50.586000)] // Manama
    [InlineData(25.285400, 51.531000)] // Doha
    [InlineData(15.369400, 44.191000)] // Sanaa
    [InlineData(20.000000, 38.600000)] // Red Sea, mid-channel
    public void Refuses_points_outside_Saudi_Arabia(double lat, double lon) => Assert.False(Boundary.Covers(lat, lon));

    [Fact] // ADR-03: GeoJSON is longitude, latitude — swapping them must not pass
    public void Axis_order_is_latitude_then_longitude() => Assert.False(Boundary.Covers(46.675300, 24.713600));

    [Fact] // ADR-03: start-up fails when the file is missing or invalid
    public void Invalid_boundary_data_fails_to_load()
    {
        using var bad = new MemoryStream("{\"type\":\"FeatureCollection\",\"features\":[]}"u8.ToArray());
        Assert.Throws<InvalidOperationException>(() => NtsBoundary.Load(bad));
    }
}
