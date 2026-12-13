// GeoAssets API host: one process serves the API (/api/*) and the built React app (wwwroot) — ADR-01, ADR-13.
using GeoAssets.Api.Errors;
using GeoAssets.Api.Middleware;
using GeoAssets.Api.Security;
using Serilog;
using Serilog.Events;
using Serilog.Formatting.Compact;

var builder = WebApplication.CreateBuilder(args);

// DataDir holds the database, images, keys and logs (technical-spec 4.5, 10).
var dataDir = Path.GetFullPath(builder.Configuration["DataDir"] ?? "data", builder.Environment.ContentRootPath);
Directory.CreateDirectory(Path.Combine(dataDir, "logs"));

// Technical and security logs (spec 8.2): console + rolling daily JSON files, 30 kept. Never bodies, cookies or tokens.
builder.Services.AddSerilog((_, log) => log
    .MinimumLevel.Is(Enum.TryParse<LogEventLevel>(builder.Configuration["Serilog:MinimumLevel"], out var level) ? level : LogEventLevel.Information)
    .MinimumLevel.Override("Microsoft.AspNetCore", LogEventLevel.Warning)
    .MinimumLevel.Override("Microsoft.EntityFrameworkCore", LogEventLevel.Warning)
    .Enrich.FromLogContext()
    .WriteTo.Console()
    .WriteTo.File(new CompactJsonFormatter(), Path.Combine(dataDir, "logs", "geoassets-.json"),
        rollingInterval: RollingInterval.Day, retainedFileCountLimit: 30));

var map = builder.Configuration.GetSection(MapSettings.Section).Get<MapSettings>() ?? new MapSettings();
map.Validate(); // unknown map settings stop the app (TC-18)
builder.Services.Configure<MapSettings>(builder.Configuration.GetSection(MapSettings.Section));

builder.Services.AddControllers();

var app = builder.Build();

app.UseMiddleware<SecurityHeadersMiddleware>();
app.UseMiddleware<ErrorHandlingMiddleware>();
app.UseSerilogRequestLogging();
app.UseDefaultFiles();
app.UseStaticFiles();
app.UseMiddleware<OriginCheckMiddleware>();
app.MapControllers();

// Unknown /api/* paths → 404 envelope; every other path returns the SPA so client-side routes work (spec 1.5).
app.MapFallback("/api/{**path}", (HttpContext ctx) => ErrorEnvelope.WriteAsync(ctx, StatusCodes.Status404NotFound, ErrorEnvelope.NotFound()));
app.MapFallbackToFile("index.html");

await app.RunAsync();

/// <summary>Entry point; public so the API tests can host it with WebApplicationFactory.</summary>
public partial class Program;
