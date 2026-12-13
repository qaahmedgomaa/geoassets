using GeoAssets.Api.Contracts;
using GeoAssets.Api.Security;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.Extensions.Options;

namespace GeoAssets.Api.Controllers;

/// <summary>Front-end settings (spec 5.2). No secrets except the Esri key when the basemap is <c>esri</c> (D-61, NFR-08).</summary>
[ApiController]
[Route("api/config")]
public sealed class ConfigController(IOptions<MapSettings> map, IConfiguration config) : ControllerBase
{
    public const int PageSize = 20; // D-29

    [HttpGet]
    [Authorize(Roles = "ADMIN,VIEWER")]
    public IActionResult Get()
    {
        var m = map.Value;
        var dto = m.Basemap switch
        {
            "esri" => new MapConfigDto(m.Engine, m.Basemap, m.EsriApiKey, null, null),
            "custom" => new MapConfigDto(m.Engine, m.Basemap, null, m.TileUrl, m.Attribution),
            _ => new MapConfigDto(m.Engine, m.Basemap, null, MapSettings.OsmTileUrl, MapSettings.OsmAttribution),
        };
        return Ok(new ConfigResponse(dto, PageSize, config.GetValue("Session:IdleTimeoutMinutes", 30)));
    }
}
