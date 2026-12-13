// GeoAssets API host: one process serves the API (/api/*) and the built React app (wwwroot) — ADR-01, ADR-13.
var builder = WebApplication.CreateBuilder(args);

builder.Services.AddControllers();

var app = builder.Build();

app.UseDefaultFiles();
app.UseStaticFiles();
app.MapControllers();

// Unknown /api/* paths stay 404; every other path returns the SPA so client-side routes work (spec 1.5).
app.MapFallback("/api/{**path}", () => Results.NotFound());
app.MapFallbackToFile("index.html");

await app.RunAsync();

/// <summary>Entry point; public so the API tests can host it with WebApplicationFactory.</summary>
public partial class Program;
