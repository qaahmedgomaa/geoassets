using GeoAssets.Data.Security;

namespace GeoAssets.Api.Security;

/// <summary>Deletes expired and idle sessions at start-up and every hour (ADR-05).</summary>
public sealed partial class SessionCleanupService(DbTicketStore store, TimeProvider clock, ILogger<SessionCleanupService> logger) : BackgroundService
{
    protected override async Task ExecuteAsync(CancellationToken stoppingToken)
    {
        using var timer = new PeriodicTimer(TimeSpan.FromHours(1), clock);
        do
        {
            try
            {
                var n = await store.DeleteExpiredAsync();
                if (n > 0) LogDeleted(logger, n);
            }
            catch (Exception ex) when (ex is not OperationCanceledException)
            {
                LogFailed(logger, ex);
            }
        }
        while (await timer.WaitForNextTickAsync(stoppingToken));
    }

    [LoggerMessage(Level = LogLevel.Information, Message = "Deleted {Count} expired sessions")]
    private static partial void LogDeleted(ILogger logger, int count);

    [LoggerMessage(Level = LogLevel.Warning, Message = "Session cleanup failed")]
    private static partial void LogFailed(ILogger logger, Exception ex);
}
