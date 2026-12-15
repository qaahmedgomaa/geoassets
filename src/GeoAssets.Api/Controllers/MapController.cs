using GeoAssets.Api.Contracts;
using GeoAssets.Application.Rules;
using GeoAssets.Application.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace GeoAssets.Api.Controllers;

/// <summary>
/// F-08 map data (technical-spec 5.7; REQ-MAP-02, -03, -05): every active asset matching the list's filters, in one
/// compact response (gzip, Program.cs). Read only for both roles; markers, clusters and popups are drawn in the browser.
/// </summary>
[ApiController]
[Route("api/map/assets")]
public sealed class MapController(AssetService service) : ControllerBase
{
    [HttpGet]
    [Authorize(Roles = "ADMIN,VIEWER")]
    public async Task<IActionResult> Get([FromQuery] string? q, [FromQuery] string? categoryId, [FromQuery] string? status,
        [FromQuery] string? from, [FromQuery] string? to, CancellationToken ct)
    {
        var points = await service.MapAsync(AssetFilter.Parse(q, categoryId, status, from, to), ct);
        return Ok(new MapDataDto(points.Count,
            [.. points.Select(p => new MapItemDto(p.Id, p.AssetNumber, p.Name, p.CategoryId, StatusText.Of(p.Status),
                p.Latitude, p.Longitude, ImageVersion.Of(p.ImageKey)))]));
    }
}
