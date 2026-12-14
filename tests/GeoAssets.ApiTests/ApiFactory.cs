using GeoAssets.Api.Security;
using Microsoft.AspNetCore.Hosting;
using Microsoft.AspNetCore.Mvc.ApplicationParts;
using Microsoft.AspNetCore.Mvc.Controllers;
using Microsoft.AspNetCore.Mvc.Testing;
using Microsoft.AspNetCore.TestHost;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Time.Testing;
using System.Reflection;

namespace GeoAssets.ApiTests;

/// <summary>Test host: the real app plus test-only controllers, its own DataDir and a controllable clock.</summary>
public class ApiFactory : WebApplicationFactory<Program>
{
    public FakeTimeProvider Clock { get; } = new(DateTimeOffset.UtcNow);

    /// <summary>The test host's data folder (database, images, tmp, keys, logs).</summary>
    public string DataDir { get; } = Path.Combine(Path.GetTempPath(), "geoassets-api-tests", Guid.NewGuid().ToString("N"));

    protected virtual IEnumerable<(string Key, string Value)> Settings => [];

    protected virtual bool IncludeNoRolesController => false;

    protected override void ConfigureWebHost(IWebHostBuilder builder)
    {
        ArgumentNullException.ThrowIfNull(builder);
        builder.UseEnvironment("Testing");
        builder.UseSetting("DataDir", DataDir);
        foreach (var (key, value) in Settings) builder.UseSetting(key, value);
        builder.ConfigureServices(s => s.AddControllers()
            .AddApplicationPart(typeof(TestOnlyController).Assembly)
            .ConfigureApplicationPartManager(m => m.FeatureProviders.Add(new ExcludeNoRoles(IncludeNoRolesController))));
        builder.ConfigureTestServices(s => s.AddSingleton<TimeProvider>(Clock));
    }

    public HttpClient CreateApiClient() =>
        CreateClient(new WebApplicationFactoryClientOptions { AllowAutoRedirect = false, HandleCookies = true });

    private sealed class ExcludeNoRoles(bool include) : IApplicationFeatureProvider<ControllerFeature>
    {
        public void PopulateFeature(IEnumerable<ApplicationPart> parts, ControllerFeature feature)
        {
            if (include) return;
            var t = feature.Controllers.FirstOrDefault(c => c.AsType() == typeof(NoRolesController));
            if (t is not null) feature.Controllers.Remove(t);
        }
    }
}

/// <summary>Test host with overridden settings, e.g. <c>new ApiFactoryWith(("Map:Basemap", "esri"))</c>.</summary>
public sealed class ApiFactoryWith(params (string Key, string Value)[] settings) : ApiFactory
{
    protected override IEnumerable<(string Key, string Value)> Settings => settings;
}

/// <summary>Test host that also loads <see cref="NoRolesController"/> (TC-21).</summary>
public sealed class ApiFactoryWithNoRolesEndpoint : ApiFactory
{
    protected override bool IncludeNoRolesController => true;
}
