using Microsoft.AspNetCore.Mvc;

namespace GeoAssets.ApiTests;

/// <summary>Endpoints that exist only in the test host (added as an application part), to force errors.</summary>
[ApiController]
[Route("api/test")]
public sealed class TestOnlyController : ControllerBase
{
    [HttpGet("throw")]
    public IActionResult Throw() => throw new InvalidOperationException("secret detail: SELECT * FROM users");

    [HttpPost("echo")]
    public IActionResult Echo() => Ok(new { ok = true });
}
