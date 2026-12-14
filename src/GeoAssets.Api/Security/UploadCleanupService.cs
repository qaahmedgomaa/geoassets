using GeoAssets.Application.Abstractions;

namespace GeoAssets.Api.Security;

/// <summary>Deletes pre-uploads not attached within 1 hour (ADR-06 step 6, P-07); runs every 15 minutes.</summary>
public sealed class UploadCleanupService(IImageStore store, TimeProvider clock, ILogger<UploadCleanupService> logger) : BackgroundService
{
    protected override async Task ExecuteAsync(CancellationToken stoppingToken)
    {
        using var timer = new PeriodicTimer(TimeSpan.FromMinutes(15), clock);
        do
        {
            try
            {
                store.DeleteExpiredUploads(clock.GetUtcNow().UtcDateTime.AddHours(-1));
            }
            catch (IOException e)
            {
                logger.LogWarning(e, "Upload cleanup failed");
            }
        }
        while (await timer.WaitForNextTickAsync(stoppingToken));
    }
}
