namespace GeoAssets.Application.Abstractions;

/// <summary>Saudi Arabia boundary check (BR-16, ADR-03). Server only; points on the border line count as inside.</summary>
public interface IBoundary
{
    bool Covers(double latitude, double longitude);
}
