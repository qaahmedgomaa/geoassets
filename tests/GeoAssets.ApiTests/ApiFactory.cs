using Microsoft.AspNetCore.Hosting;
using Microsoft.AspNetCore.Mvc.Testing;
using Microsoft.Extensions.DependencyInjection;

namespace GeoAssets.ApiTests;

/// <summary>Test host: the real app plus test-only controllers, with its own temporary DataDir.</summary>
public class ApiFactory : WebApplicationFactory<Program>
{
    protected virtual IEnumerable<(string Key, string Value)> Settings => [];

    protected override void ConfigureWebHost(IWebHostBuilder builder)
    {
        ArgumentNullException.ThrowIfNull(builder);
        builder.UseEnvironment("Testing");
        builder.UseSetting("DataDir", Path.Combine(Path.GetTempPath(), "geoassets-api-tests", Guid.NewGuid().ToString("N")));
        foreach (var (key, value) in Settings) builder.UseSetting(key, value);
        builder.ConfigureServices(s => s.AddControllers().AddApplicationPart(typeof(TestOnlyController).Assembly));
    }
}

/// <summary>Test host with overridden settings, e.g. <c>new ApiFactoryWith(("Map:Basemap", "esri"))</c>.</summary>
public sealed class ApiFactoryWith(params (string Key, string Value)[] settings) : ApiFactory
{
    protected override IEnumerable<(string Key, string Value)> Settings => settings;
}
