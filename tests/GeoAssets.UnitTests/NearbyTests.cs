using GeoAssets.Application.Abstractions;
using GeoAssets.Application.Domain;
using GeoAssets.Application.Rules;
using GeoAssets.Application.Services;
using NSubstitute;

namespace GeoAssets.UnitTests;

// T-14 (Refs #24): TC-07, TC-09 and the 10 m decision with a mocked repository (ADR-04 rev 4; BR-07, BR-21).
public sealed class NearbyTests
{
    private const double Lat = 24.713600, Lon = 46.675300; // Riyadh

    private static double NorthBy(double meters) => Lat + meters / Haversine.EarthRadiusM * 180 / Math.PI;

    private static double EastBy(double lat, double meters) => meters / (Haversine.EarthRadiusM * Math.Cos(lat * Math.PI / 180)) * 180 / Math.PI;

    [Theory] // TC-07
    [InlineData(9.9, true)]
    [InlineData(10.0, true)]
    [InlineData(10.1, false)]
    [InlineData(11.0, false)]
    public async Task Ten_metres_or_less_is_nearby(double meters, bool nearby)
    {
        var repo = Substitute.For<IAssetRepository>();
        repo.FindNearbyCandidatesAsync(3, Arg.Any<NearbyBox>(), null, Arg.Any<CancellationToken>())
            .Returns([new NearbyCandidate(7, "GA-000007", "Palm 7", NorthBy(meters), Lon)]);

        var hits = await new NearbyService(repo).FindAsync(3, Lat, Lon, excludeId: null);

        Assert.Equal(nearby, hits.Count == 1);
        if (nearby) Assert.Equal(Math.Round(meters, 1), hits[0].DistanceM);
    }

    [Fact]
    public void Haversine_is_symmetric_and_matches_an_east_offset()
    {
        var east = Lon + EastBy(Lat, 10.0);
        Assert.Equal(10.0, Haversine.Meters(Lat, Lon, Lat, east), 3);
        Assert.Equal(Haversine.Meters(Lat, Lon, NorthBy(7), east), Haversine.Meters(NorthBy(7), east, Lat, Lon), 9);
        Assert.Equal(0.0, Haversine.Meters(Lat, Lon, Lat, Lon));
    }

    [Theory] // ADR-04 step 2: the box (±0.0001°, longitude / cos latitude) holds every point within 10 m
    [InlineData(16.70)]
    [InlineData(24.71)]
    [InlineData(32.10)]
    public void Box_contains_points_ten_metres_away_in_every_direction(double lat)
    {
        var box = NearbyBox.Around(lat, Lon);
        var dLat = 10.0 / Haversine.EarthRadiusM * 180 / Math.PI;
        var dLon = EastBy(lat, 10.0);
        Assert.True(box.Contains(lat + dLat, Lon) && box.Contains(lat - dLat, Lon));
        Assert.True(box.Contains(lat, Lon + dLon) && box.Contains(lat, Lon - dLon));
        Assert.Equal(0.0001, box.MaxLat - lat, 9);
    }

    [Fact] // TC-09 (BR-21): on add always; on edit only when location or category changes
    public void Check_runs_on_add_and_on_location_or_category_change_only()
    {
        var a = new Asset { Id = 5, CategoryId = 3, Latitude = Lat, Longitude = Lon, Name = "Palm", Status = AssetStatus.Good, Notes = "n" };

        Assert.True(NearbyService.NeedsCheck(null, 3, Lat, Lon));             // add
        Assert.False(NearbyService.NeedsCheck(a, 3, Lat, Lon));                // name / status / notes / image change: same location + category
        Assert.False(NearbyService.NeedsCheck(a, 3, Lat + 0.0000001, Lon));    // below the stored precision (6 decimals)
        Assert.True(NearbyService.NeedsCheck(a, 3, Lat + 0.000001, Lon));      // location moved
        Assert.True(NearbyService.NeedsCheck(a, 3, Lat, Lon - 0.000001));
        Assert.True(NearbyService.NeedsCheck(a, 4, Lat, Lon));                 // category changed
    }

    [Fact] // TC-08 (service part): the asset itself is excluded through the query
    public async Task Edit_passes_its_own_id_to_the_query()
    {
        var repo = Substitute.For<IAssetRepository>();
        repo.FindNearbyCandidatesAsync(default, default!, default, default).ReturnsForAnyArgs([]);
        await new NearbyService(repo).FindAsync(3, Lat, Lon, excludeId: 5);
        await repo.Received(1).FindNearbyCandidatesAsync(3, Arg.Any<NearbyBox>(), 5, Arg.Any<CancellationToken>());
    }
}
