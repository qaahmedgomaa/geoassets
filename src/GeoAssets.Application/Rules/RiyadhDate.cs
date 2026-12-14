namespace GeoAssets.Application.Rules;

/// <summary>Calendar day in Asia/Riyadh (UTC+3, no daylight saving) — BR-14, NFR-04.</summary>
public static class RiyadhDate
{
    private static readonly TimeZoneInfo Zone = TimeZoneInfo.FindSystemTimeZoneById("Asia/Riyadh");

    public static DateOnly Today(TimeProvider clock)
    {
        ArgumentNullException.ThrowIfNull(clock);
        return DateOnly.FromDateTime(TimeZoneInfo.ConvertTime(clock.GetUtcNow(), Zone).DateTime);
    }
}
