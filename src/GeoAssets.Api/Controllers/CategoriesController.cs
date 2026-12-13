using GeoAssets.Api.Contracts;
using GeoAssets.Application.Domain;
using GeoAssets.Application.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace GeoAssets.Api.Controllers;

/// <summary>F-03 categories (technical-spec 5.4). Viewers read only (BR-12).</summary>
[ApiController]
[Route("api/categories")]
public sealed class CategoriesController(CategoryService service) : ControllerBase
{
    [HttpGet]
    [Authorize(Roles = "ADMIN,VIEWER")]
    public async Task<IActionResult> List(CancellationToken ct) => Ok((await service.ListAsync(ct)).Select(ToDto));

    [HttpPost]
    [Authorize(Roles = "ADMIN")]
    public async Task<IActionResult> Create([FromBody] CategoryRequest request, CancellationToken ct)
    {
        ArgumentNullException.ThrowIfNull(request);
        return StatusCode(StatusCodes.Status201Created, ToDto(await service.CreateAsync(request.NameAr, request.NameEn, ct)));
    }

    [HttpPut("{id:int}")]
    [Authorize(Roles = "ADMIN")]
    public async Task<IActionResult> Rename(int id, [FromBody] CategoryRequest request, CancellationToken ct)
    {
        ArgumentNullException.ThrowIfNull(request);
        return Ok(ToDto(await service.RenameAsync(id, request.NameAr, request.NameEn, ct)));
    }

    [HttpDelete("{id:int}")]
    [Authorize(Roles = "ADMIN")]
    public async Task<IActionResult> Delete(int id, CancellationToken ct)
    {
        await service.DeleteAsync(id, ct);
        return NoContent();
    }

    private static CategoryDto ToDto(Category c) => new(c.Id, c.NameAr, c.NameEn);
}
