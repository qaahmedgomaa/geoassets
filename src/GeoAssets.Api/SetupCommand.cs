using GeoAssets.Api.Security;
using GeoAssets.Application.Errors;
using GeoAssets.Application.Services;

namespace GeoAssets.Api;

/// <summary>
/// `setup` command (ADR-09): creates the first Admin. Values come from GEOASSETS_ADMIN_USERNAME,
/// GEOASSETS_ADMIN_FULLNAME and GEOASSETS_ADMIN_PASSWORD, or are asked on the console. The password is never echoed or logged.
/// </summary>
public static class SetupCommand
{
    public static async Task<int> RunAsync(IServiceProvider services)
    {
        ArgumentNullException.ThrowIfNull(services);
        var username = Environment.GetEnvironmentVariable("GEOASSETS_ADMIN_USERNAME") ?? Ask("Admin username: ");
        var fullName = Environment.GetEnvironmentVariable("GEOASSETS_ADMIN_FULLNAME") ?? Ask("Admin full name: ");
        var password = Environment.GetEnvironmentVariable("GEOASSETS_ADMIN_PASSWORD") ?? AskSecret("Admin password (min 8): ");

        await using var scope = services.CreateAsyncScope();
        var auth = scope.ServiceProvider.GetRequiredService<AuthService>();
        try
        {
            var user = await auth.CreateFirstAdminAsync(username, fullName, password);
            SecurityLog.FirstAdminCreated(scope.ServiceProvider.GetRequiredService<ILoggerFactory>().CreateLogger(SecurityLog.Category), user.Id, user.UsernameKey);
            await Console.Out.WriteLineAsync($"First Admin '{user.Username}' created.");
            return 0;
        }
        catch (RuleException)
        {
            await Console.Error.WriteLineAsync("An Admin already exists. Setup did nothing.");
            return 1;
        }
        catch (ValidationException ex)
        {
            await Console.Error.WriteLineAsync("Invalid input: " + string.Join(", ", ex.Fields.Select(f => $"{f.Field} {f.Code}")));
            return 2;
        }
    }

    private static string Ask(string prompt)
    {
        Console.Write(prompt);
        return Console.ReadLine() ?? "";
    }

    private static string AskSecret(string prompt)
    {
        Console.Write(prompt);
        if (Console.IsInputRedirected) return Console.ReadLine() ?? "";
        var chars = new List<char>();
        while (true)
        {
            var k = Console.ReadKey(intercept: true);
            if (k.Key == ConsoleKey.Enter) break;
            if (k.Key == ConsoleKey.Backspace) { if (chars.Count > 0) chars.RemoveAt(chars.Count - 1); continue; }
            chars.Add(k.KeyChar);
        }
        Console.WriteLine();
        return new string(chars.ToArray());
    }
}
