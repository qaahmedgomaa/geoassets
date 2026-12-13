namespace GeoAssets.Api.Security;

/// <summary>Security log events (technical-spec 8.2). Never passwords, cookies, tokens or request bodies.</summary>
public static partial class SecurityLog
{
    public const string Category = "GeoAssets.Security";

    [LoggerMessage(EventId = 1001, Level = LogLevel.Information, Message = "Security: login success user {UserId} ({UsernameKey}) from {Ip}")]
    public static partial void LoginSucceeded(ILogger logger, int userId, string usernameKey, string? ip);

    [LoggerMessage(EventId = 1002, Level = LogLevel.Warning, Message = "Security: login failed for {UsernameKey} from {Ip}: {Reason}")]
    public static partial void LoginFailed(ILogger logger, string usernameKey, string? ip, string reason);

    [LoggerMessage(EventId = 1003, Level = LogLevel.Information, Message = "Security: logout user {UserId}")]
    public static partial void LoggedOut(ILogger logger, string? userId);

    [LoggerMessage(EventId = 1004, Level = LogLevel.Information, Message = "Security: first Admin created, user {UserId} ({UsernameKey})")]
    public static partial void FirstAdminCreated(ILogger logger, int userId, string usernameKey);

    [LoggerMessage(EventId = 1010, Level = LogLevel.Information, Message = "Security: user {TargetId} {Action} by {ActorId}")]
    public static partial void UserChanged(ILogger logger, int targetId, string action, int actorId);
}
