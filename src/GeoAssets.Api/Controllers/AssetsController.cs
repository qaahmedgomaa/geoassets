using System.Globalization;
using GeoAssets.Api.Contracts;
using GeoAssets.Application.Domain;
using GeoAssets.Application.Errors;
using GeoAssets.Application.Rules;
using GeoAssets.Application.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace GeoAssets.Api.Controllers;

/// <summary>F-04 asset records, F-06 nearby warning (technical-spec 5.5). Viewers read only (BR-12). No restore (BR-05).</summary>
[ApiController]
[Route("api/assets")]
public sealed class AssetsController(AssetService service) : ControllerBase
{
    [HttpGet]
    [Authorize(Roles = "ADMIN,VIEWER")]
    public async Task<IActionResult> List([FromQuery] string? q, [FromQuery] string? categoryId, [FromQuery] string? status,
        [FromQuery] string? from, [FromQuery] string? to, [FromQuery] string? page, CancellationToken ct)
    {
        var result = await service.ListAsync(AssetFilter.Parse(q, categoryId, status, from, to), page, ct);
        return Ok(new AssetListDto(
            [.. result.Items.Select(a => new AssetListItemDto(a.Id, a.AssetNumber, a.Name,
                new CategoryDto(a.Category.Id, a.Category.NameAr, a.Category.NameEn), StatusText.Of(a.Status),
                a.RegistrationDate.ToString("yyyy-MM-dd", CultureInfo.InvariantCulture)))],
            result.Page, result.PageSize, result.Total, result.TotalPages));
    }

    [HttpGet("{id:int}")]
    [Authorize(Roles = "ADMIN,VIEWER")]
    public async Task<IActionResult> Get(int id, CancellationToken ct) => Ok(ToDto(await service.GetAsync(id, ct)));

    [HttpPost]
    [Authorize(Roles = "ADMIN")]
    public async Task<IActionResult> Create([FromBody] CreateAssetRequest r, CancellationToken ct)
    {
        ArgumentNullException.ThrowIfNull(r);
        try
        {
            var id = await service.CreateAsync(new AssetInput(r.Name, r.CategoryId, r.Status, r.Latitude, r.Longitude, r.Notes, r.ImageUploadId, r.ConfirmNearby == true), ct);
            return StatusCode(StatusCodes.Status201Created, ToDto(await service.GetAsync(id, ct)));
        }
        catch (NearbyException e)
        {
            return Nearby(e);
        }
    }

    [HttpPut("{id:int}")]
    [Authorize(Roles = "ADMIN")]
    public async Task<IActionResult> Update(int id, [FromBody] UpdateAssetRequest r, CancellationToken ct)
    {
        ArgumentNullException.ThrowIfNull(r);
        try
        {
            await service.UpdateAsync(id, new AssetInput(r.Name, r.CategoryId, r.Status, r.Latitude, r.Longitude, r.Notes, r.ImageUploadId, r.ConfirmNearby == true, r.RemoveImage == true), ct);
            return Ok(ToDto(await service.GetAsync(id, ct)));
        }
        catch (NearbyException e)
        {
            return Nearby(e);
        }
    }

    [HttpDelete("{id:int}")]
    [Authorize(Roles = "ADMIN")]
    public async Task<IActionResult> Delete(int id, CancellationToken ct)
    {
        await service.ArchiveAsync(id, ct);
        return NoContent();
    }

    // 409 { error: { type: "nearby", code: "MSG-09", nearby: [ { id, assetNumber, name, distanceM } ] } } (spec 5.1)
    private ObjectResult Nearby(NearbyException e) =>
        new(new { error = new { type = "nearby", code = e.Code, nearby = e.Hits } }) { StatusCode = StatusCodes.Status409Conflict };

    private static AssetDetailsDto ToDto(Asset a) => new(
        a.Id, a.AssetNumber, a.Name, new CategoryDto(a.Category.Id, a.Category.NameAr, a.Category.NameEn), StatusText.Of(a.Status),
        a.Latitude, a.Longitude, a.Notes, a.ImageKey is not null, ImageVersion.Of(a.ImageKey), a.RegistrationDate.ToString("yyyy-MM-dd", CultureInfo.InvariantCulture),
        DateTime.SpecifyKind(a.UpdatedAtUtc, DateTimeKind.Utc));
}
