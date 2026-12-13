using System.Net;
using System.Text.Json;

namespace GeoAssets.ApiTests;

// TC-54 (T-03, Refs #17): unknown /api path → 404 envelope; forced error → 500 MSG-28 without details; health public.
public sealed class ErrorTests(ApiFactory factory) : IClassFixture<ApiFactory>
{
    [Fact]
    public async Task Unknown_api_path_returns_404_envelope()
    {
        using var client = factory.CreateClient();
        using var res = await client.GetAsync(new Uri("/api/does-not-exist", UriKind.Relative));

        Assert.Equal(HttpStatusCode.NotFound, res.StatusCode);
        using var json = JsonDocument.Parse(await res.Content.ReadAsStringAsync());
        Assert.Equal("not_found", json.RootElement.GetProperty("error").GetProperty("type").GetString());
    }

    [Fact]
    public async Task Unexpected_error_returns_500_MSG_28_with_request_id_and_no_details()
    {
        using var client = factory.CreateClient();
        using var res = await client.GetAsync(new Uri("/api/test/throw", UriKind.Relative));

        Assert.Equal(HttpStatusCode.InternalServerError, res.StatusCode);
        var body = await res.Content.ReadAsStringAsync();
        using var json = JsonDocument.Parse(body);
        var error = json.RootElement.GetProperty("error");
        Assert.Equal("server", error.GetProperty("type").GetString());
        Assert.Equal("MSG-28", error.GetProperty("code").GetString());
        Assert.False(string.IsNullOrEmpty(error.GetProperty("requestId").GetString()));
        Assert.DoesNotContain("SELECT", body, StringComparison.Ordinal);
        Assert.DoesNotContain("InvalidOperationException", body, StringComparison.Ordinal);
        Assert.DoesNotContain(" at ", body, StringComparison.Ordinal);
    }

    [Fact]
    public async Task Health_is_public_and_json_is_not_cached()
    {
        using var client = factory.CreateClient();
        using var res = await client.GetAsync(new Uri("/api/health", UriKind.Relative));

        Assert.Equal(HttpStatusCode.OK, res.StatusCode);
        Assert.True(res.Headers.CacheControl?.NoStore);
    }
}
