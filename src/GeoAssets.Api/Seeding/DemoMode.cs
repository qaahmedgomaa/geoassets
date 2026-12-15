namespace GeoAssets.Api.Seeding;

/// <summary>
/// Demo mode guard (ADR-09, NFR-07, NFR-08, TC-91): with <c>Demo:Enabled = true</c> the app holds published demo
/// passwords, so it may listen on loopback addresses only and never run in IIS. Anything else stops the start.
/// </summary>
public static class DemoMode
{
    public const string Setting = "Demo:Enabled";
    public const string Banner = "DEMO MODE — not for real data. Demo accounts are public. Listening on this computer only.";

    /// <summary>Returns null when demo mode may start, otherwise the reason it may not.</summary>
    /// <param name="urls">The <c>Urls</c> setting (also from <c>--urls</c> or <c>ASPNETCORE_URLS</c>), ";"-separated.</param>
    /// <param name="kestrelUrls">Urls of <c>Kestrel:Endpoints:*:Url</c>, if any.</param>
    /// <param name="portsOnAllInterfaces">True when <c>ASPNETCORE_HTTP_PORTS</c> / <c>HTTPS_PORTS</c> are set (they bind every interface).</param>
    /// <param name="inIis">True when hosted in IIS.</param>
    public static string? Refusal(string? urls, IEnumerable<string> kestrelUrls, bool portsOnAllInterfaces, bool inIis)
    {
        ArgumentNullException.ThrowIfNull(kestrelUrls);
        if (inIis) return "Demo mode cannot run in IIS. Turn off Demo:Enabled for a hosted installation.";
        var all = (urls ?? "").Split(';', StringSplitOptions.RemoveEmptyEntries | StringSplitOptions.TrimEntries)
            .Concat(kestrelUrls).ToList();
        if (all.Count == 0 && portsOnAllInterfaces)
            return "Demo mode needs Urls on localhost (e.g. http://localhost:5000); HTTP_PORTS listens on every network address.";
        var open = all.Where(u => !IsLoopback(u)).ToList();
        return open.Count == 0
            ? null
            : $"Demo mode listens on this computer only. Not allowed: {string.Join(", ", open)}. Use http://localhost:<port> or turn off Demo:Enabled.";
    }

    private static bool IsLoopback(string url)
    {
        var sep = url.IndexOf("://", StringComparison.Ordinal);
        var rest = sep < 0 ? url : url[(sep + 3)..];
        var host = rest.StartsWith('[') ? rest[..(rest.IndexOf(']') + 1)] : rest.Split(':', '/')[0];
        return host.Equals("localhost", StringComparison.OrdinalIgnoreCase) || host == "127.0.0.1" || host == "[::1]";
    }
}
