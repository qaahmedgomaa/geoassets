// GeoAssets API host: one process serves the API (/api/*) and the built React app (wwwroot) — ADR-01, ADR-13.
using System.Text.Json.Serialization;
using GeoAssets.Api;
using GeoAssets.Api.Errors;
using Microsoft.AspNetCore.Mvc;
using GeoAssets.Api.Middleware;
using GeoAssets.Api.Security;
using GeoAssets.Api.Seeding;
using GeoAssets.Application.Abstractions;
using GeoAssets.Application.Services;
using GeoAssets.Data;
using GeoAssets.Data.Geo;
using GeoAssets.Data.Images;
using GeoAssets.Data.Repositories;
using GeoAssets.Data.Security;
using Microsoft.EntityFrameworkCore;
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

// Database: SQLite for development/demo (ADR-11); Oracle only after T-34.
var connection = (builder.Configuration.GetConnectionString("GeoAssets") ?? "Data Source={DataDir}/geoassets.db")
    .Replace("{DataDir}", dataDir, StringComparison.Ordinal);
builder.Services.AddDbContext<GeoAssetsDbContext>(o => o.UseGeoAssetsSqlite(connection));

builder.Services.AddSingleton(TimeProvider.System);
builder.Services.AddSingleton<IPasswordHasher, IdentityPasswordHasher>();
builder.Services.AddScoped<IUnitOfWork, UnitOfWork>();
builder.Services.AddScoped<ICounterRepository, CounterRepository>();
builder.Services.AddScoped<IUserRepository, UserRepository>();
builder.Services.AddScoped<AuthService>();
builder.Services.AddScoped<UserService>();
builder.Services.AddScoped<ICategoryRepository, CategoryRepository>();
builder.Services.AddScoped<CategoryService>();
builder.Services.AddScoped<IAssetRepository, AssetRepository>();
builder.Services.AddScoped<NearbyService>();
builder.Services.AddScoped<AssetService>();
builder.Services.AddScoped<DashboardService>();
builder.Services.AddSingleton<IImageStore>(new FileImageStore(dataDir)); // DataDir/tmp, DataDir/images (ADR-06)
builder.Services.AddSingleton<IImageProcessor, SkiaImageProcessor>();
builder.Services.AddScoped<ImageService>();
builder.Services.AddHostedService<UploadCleanupService>();
builder.Services.AddSingleton<IBoundary>(NtsBoundary.LoadSaudiArabia()); // loaded at start; missing / invalid file stops start-up (ADR-03)
builder.Services.AddGeoAssetsAuth(builder.Configuration, dataDir);

// gzip only for the map data (NFR-06, technical-spec 5.7): one large response with no secrets. Other API responses
// stay uncompressed (some carry the CSRF token; compressing secrets next to reflected input invites BREACH-style attacks).
builder.Services.AddResponseCompression(o =>
{
    o.EnableForHttps = true;
    o.Providers.Add<Microsoft.AspNetCore.ResponseCompression.GzipCompressionProvider>();
});
builder.Services.AddControllers(o =>
    {
        o.Filters.Add<CsrfFilter>(); // every POST/PUT/PATCH/DELETE (ADR-05)
    })
    .AddJsonOptions(o =>
    {
        o.JsonSerializerOptions.UnmappedMemberHandling = JsonUnmappedMemberHandling.Disallow; // no mass assignment
        o.JsonSerializerOptions.DefaultIgnoreCondition = JsonIgnoreCondition.WhenWritingNull;
    });
// Invalid request body (malformed JSON, unknown field, missing body) → error envelope, no parser text or type names
// (technical-spec 5.1 check order step 4; BUG-01 #60).
builder.Services.Configure<ApiBehaviorOptions>(o => o.InvalidModelStateResponseFactory = _ => ErrorEnvelope.InvalidBody());

var app = builder.Build();

await using (var scope = app.Services.CreateAsyncScope())
{
    await scope.ServiceProvider.GetRequiredService<GeoAssetsDbContext>().Database.MigrateAsync(); // SQLite (dev/demo)
}

// `dotnet run -- setup`: creates the database and the first Admin, then exits (ADR-09).
if (args.Length > 0 && args[0] == "setup")
{
    return await SetupCommand.RunAsync(app.Services);
}

// Demo mode and data sets (ADR-09, TC-91, TC-74).
var demo = app.Configuration.GetValue<bool>(DemoMode.Setting);
if (args.Length > 0 && args[0] == "seed-demo") return await SeedCommands.SeedDemoAsync(app.Services, demo);
if (args.Length > 0 && args[0] == "seed-10k") return await SeedCommands.Seed10kAsync(app.Services);
if (demo)
{
    var refusal = DemoMode.Refusal(
        app.Configuration["urls"],
        app.Configuration.GetSection("Kestrel:Endpoints").GetChildren().Select(e => e["Url"]).OfType<string>(),
        !string.IsNullOrEmpty(app.Configuration["http_ports"]) || !string.IsNullOrEmpty(app.Configuration["https_ports"]),
        Environment.GetEnvironmentVariable("APP_POOL_ID") is not null);
    if (refusal is not null)
    {
        app.Logger.LogCritical("Start refused: {Reason}", refusal);
        await Console.Error.WriteLineAsync(refusal);
        return 3;
    }
    app.Logger.LogWarning("{Banner}", DemoMode.Banner);
    var loaded = await SeedCommands.LoadDemoIfEmptyAsync(app.Services);
    if (loaded > 0) app.Logger.LogInformation("Demo data loaded on first start: {Count} assets", loaded);
}

app.UseMiddleware<SecurityHeadersMiddleware>();
app.UseMiddleware<ErrorHandlingMiddleware>();
app.UseSerilogRequestLogging();
app.UseDefaultFiles();
app.UseStaticFiles();
app.UseWhen(c => c.Request.Path.StartsWithSegments("/api/map", StringComparison.OrdinalIgnoreCase), b => b.UseResponseCompression());
app.UseMiddleware<OriginCheckMiddleware>();
app.UseAuthentication();
app.UseAuthorization();
app.MapControllers();

// Unknown /api/* paths → 404 envelope; every other path returns the SPA so client-side routes work (spec 1.5).
app.MapFallback("/api/{**path}", (HttpContext ctx) => ErrorEnvelope.WriteAsync(ctx, StatusCodes.Status404NotFound, ErrorEnvelope.NotFound()))
    .AllowAnonymous();
app.MapFallbackToFile("index.html").AllowAnonymous();

EndpointRoleCheck.Verify(((IEndpointRouteBuilder)app).DataSources.SelectMany(d => d.Endpoints)); // TC-21

await app.RunAsync();
return 0;

/// <summary>Entry point; public so the API tests can host it with WebApplicationFactory.</summary>
public partial class Program;
