using GeoAssets.Api.Errors;
using GeoAssets.Application.Domain;
using GeoAssets.Application.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Http.Features;
using Microsoft.AspNetCore.Mvc;

namespace GeoAssets.Api.Controllers;

/// <summary>F-05 image upload and image routes (technical-spec 5.5, ADR-06).</summary>
[ApiController]
public sealed class ImagesController(ImageService images) : ControllerBase
{
    private const long MultipartOverhead = 64 * 1024;

    /// <summary>One multipart field <c>file</c>; larger than 5,242,880 bytes → 413 MSG-08 while reading.</summary>
    [HttpPost("api/uploads/images")]
    [Authorize(Roles = "ADMIN")]
    [RequestSizeLimit(ImageService.MaxBytes + MultipartOverhead)]
    [RequestFormLimits(MultipartBodyLengthLimit = ImageService.MaxBytes)]
    public async Task<IActionResult> Upload() // no bound parameters: MVC must not read the form before the limits below
    {
        var ct = HttpContext.RequestAborted;
        IFormFile? file;
        try
        {
            if (!Request.HasFormContentType) return Invalid(StatusCodes.Status400BadRequest);
            var form = await Request.ReadFormAsync(ct);
            file = form.Files.GetFile("file");
        }
        catch (InvalidDataException e)
        {
            // "Multipart body length limit … exceeded" → 413; empty or broken multipart → 400
            return Invalid(e.Message.Contains("limit", StringComparison.OrdinalIgnoreCase) ? StatusCodes.Status413RequestEntityTooLarge : StatusCodes.Status400BadRequest);
        }
        catch (BadHttpRequestException e) when (e.StatusCode == StatusCodes.Status413RequestEntityTooLarge)
        {
            return Invalid(StatusCodes.Status413RequestEntityTooLarge);
        }
        catch (IOException)
        {
            return Invalid(StatusCodes.Status400BadRequest);                 // empty or broken multipart body
        }
        if (file is null) return Invalid(StatusCodes.Status400BadRequest);
        if (file.Length > ImageService.MaxBytes) return Invalid(StatusCodes.Status413RequestEntityTooLarge);

        await using var stream = file.OpenReadStream();
        var id = images.Upload(stream, file.Length);
        return StatusCode(StatusCodes.Status201Created, new { uploadId = id.ToString("D") });
    }

    [HttpGet("api/assets/{id:int}/image")]
    [Authorize(Roles = "ADMIN,VIEWER")]
    public Task<IActionResult> Image(int id, CancellationToken ct) => Send(id, thumbnail: false, ct);

    [HttpGet("api/assets/{id:int}/thumbnail")]
    [Authorize(Roles = "ADMIN,VIEWER")]
    public Task<IActionResult> Thumbnail(int id, CancellationToken ct) => Send(id, thumbnail: true, ct);

    private async Task<IActionResult> Send(int id, bool thumbnail, CancellationToken ct)
    {
        var (path, type) = await images.FindAsync(id, thumbnail, ct);
        Response.Headers.XContentTypeOptions = "nosniff";
        // ADR-06 (#27): the browser may keep it privately for an hour; the URL carries the image version, so a replaced
        // photo gets a new URL and is never served from an old cache entry.
        Response.Headers.CacheControl = "private, max-age=3600";
        return PhysicalFile(path, type == ImageType.Png ? "image/png" : "image/jpeg");
    }

    private static ObjectResult Invalid(int status) =>
        new(new { error = new { type = "validation", fields = new[] { new { field = "file", code = "MSG-08" } } } }) { StatusCode = status };
}
