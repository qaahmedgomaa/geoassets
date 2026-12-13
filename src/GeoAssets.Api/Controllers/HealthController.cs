using Microsoft.AspNetCore.Mvc;

namespace GeoAssets.Api.Controllers;

/// <summary>Liveness check used by the build scripts, CI and the reviewer package (T-01).</summary>
[ApiController]
[Route("api/health")]
public sealed class HealthController : ControllerBase
{
    [HttpGet]
    public IActionResult Get() => Ok(new { status = "ok" });
}
