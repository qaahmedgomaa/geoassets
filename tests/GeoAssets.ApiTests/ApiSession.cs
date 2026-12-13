using System.Net.Http.Json;
using System.Text.Json;

namespace GeoAssets.ApiTests;

/// <summary>A logged-in client that sends the CSRF token on unsafe requests.</summary>
public sealed class ApiSession : IDisposable
{
    private readonly HttpClient _client;
    private string _csrf = "";

    private ApiSession(HttpClient client) => _client = client;

    public HttpClient Client => _client;

    public string CsrfToken => _csrf;

    public static async Task<ApiSession> LoginAsync(ApiFactory f, string username, string password)
    {
        ArgumentNullException.ThrowIfNull(f);
        var s = new ApiSession(f.CreateApiClient());
        using var res = await s._client.PostAsJsonAsync(new Uri("/api/auth/login", UriKind.Relative), new { username, password });
        res.EnsureSuccessStatusCode();
        s._csrf = (await res.Content.ReadFromJsonAsync<JsonElement>()).GetProperty("csrfToken").GetString()!;
        return s;
    }

    public Task<HttpResponseMessage> GetAsync(string path) => _client.GetAsync(new Uri(path, UriKind.Relative));

    public Task<HttpResponseMessage> PostAsync(string path, object? body = null) => SendAsync(HttpMethod.Post, path, body);

    public Task<HttpResponseMessage> PatchAsync(string path, object body) => SendAsync(HttpMethod.Patch, path, body);

    public Task<HttpResponseMessage> PutAsync(string path, object body) => SendAsync(HttpMethod.Put, path, body);

    public Task<HttpResponseMessage> DeleteAsync(string path) => SendAsync(HttpMethod.Delete, path, null);

    public async Task<HttpResponseMessage> SendAsync(HttpMethod method, string path, object? body)
    {
        using var req = new HttpRequestMessage(method, path);
        if (body is not null) req.Content = JsonContent.Create(body);
        req.Headers.Add("X-CSRF-TOKEN", _csrf);
        return await _client.SendAsync(req);
    }

    public async Task<HttpResponseMessage> SendRawAsync(HttpMethod method, string path, HttpContent content)
    {
        using var req = new HttpRequestMessage(method, path) { Content = content };
        req.Headers.Add("X-CSRF-TOKEN", _csrf);
        return await _client.SendAsync(req);
    }

    public static async Task<(string Type, string? Code, string Raw)> ErrorOf(HttpResponseMessage res)
    {
        ArgumentNullException.ThrowIfNull(res);
        var raw = await res.Content.ReadAsStringAsync();
        using var json = JsonDocument.Parse(raw);
        var e = json.RootElement.GetProperty("error");
        return (e.GetProperty("type").GetString()!, e.TryGetProperty("code", out var c) ? c.GetString() : null, raw);
    }

    public void Dispose() => _client.Dispose();
}
