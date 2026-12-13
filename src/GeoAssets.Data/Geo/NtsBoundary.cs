using GeoAssets.Application.Abstractions;
using NetTopologySuite.Features;
using NetTopologySuite.Geometries;
using NetTopologySuite.Geometries.Prepared;
using NetTopologySuite.IO;
using Newtonsoft.Json;

namespace GeoAssets.Data.Geo;

/// <summary>
/// BR-16 check with NetTopologySuite (ADR-03): the geoBoundaries SAU ADM0 polygon is read once, prepared, and every
/// point is tested with <c>Covers</c> (points on the border line count as inside). Singleton; thread-safe for reads.
/// </summary>
public sealed class NtsBoundary : IBoundary
{
    private const string ResourceName = "GeoAssets.Data.Geo.Resources.sau-adm0.geojson";
    private static readonly GeometryFactory Factory = new(new PrecisionModel(), 4326);
    private readonly IPreparedGeometry _prepared;
    private readonly Envelope _envelope;

    private NtsBoundary(Geometry polygon)
    {
        _prepared = PreparedGeometryFactory.Prepare(polygon);
        _envelope = polygon.EnvelopeInternal;
    }

    /// <summary>Loads the embedded Saudi Arabia boundary; throws when it is missing or invalid (start-up fails).</summary>
    public static NtsBoundary LoadSaudiArabia()
    {
        using var stream = typeof(NtsBoundary).Assembly.GetManifestResourceStream(ResourceName)
            ?? throw new InvalidOperationException($"Boundary resource {ResourceName} is missing.");
        return Load(stream);
    }

    public static NtsBoundary Load(Stream geoJson)
    {
        ArgumentNullException.ThrowIfNull(geoJson);
        FeatureCollection? features;
        using (var text = new StreamReader(geoJson))
        using (var json = new JsonTextReader(text))
        {
            features = GeoJsonSerializer.Create().Deserialize<FeatureCollection>(json);
        }
        var areas = features?.Select(f => f.Geometry).Where(g => g is Polygon or MultiPolygon).ToList() ?? [];
        if (areas.Count == 0) throw new InvalidOperationException("Boundary data has no polygon.");
        var polygon = areas.Count == 1 ? areas[0] : Factory.BuildGeometry(areas).Union();
        if (!polygon.IsValid || polygon.IsEmpty) throw new InvalidOperationException("Boundary polygon is not valid.");
        return new NtsBoundary(polygon);
    }

    public bool Covers(double latitude, double longitude)
    {
        if (!_envelope.Covers(longitude, latitude)) return false; // fast refusal far away
        return _prepared.Covers(Factory.CreatePoint(new Coordinate(longitude, latitude))); // GeoJSON order: lon, lat
    }
}
