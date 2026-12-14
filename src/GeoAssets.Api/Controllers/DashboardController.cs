using GeoAssets.Api.Contracts;
using GeoAssets.Application.Rules;
using GeoAssets.Application.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace GeoAssets.Api.Controllers;

/// <summary>F-09 dashboard (technical-spec 5.8): same content for Admin and Viewer.</summary>
[ApiController]
[Route("api/dashboard")]
public sealed class DashboardController(DashboardService service) : ControllerBase
{
    [HttpGet]
    [Authorize(Roles = "ADMIN,VIEWER")]
    public async Task<IActionResult> Get(CancellationToken ct)
    {
        var d = await service.GetAsync(ct);
        return Ok(new DashboardDto(
            d.Total,
            d.ByStatus.ToDictionary(s => StatusText.Of(s.Key), s => s.Value),
            [.. d.ByCategory.Select(c => new DashboardCategoryDto(c.Category.Id, c.Category.NameAr, c.Category.NameEn, c.Count))]));
    }
}
