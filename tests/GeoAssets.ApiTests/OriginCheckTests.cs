using System.Net;
using System.Net.Http.Json;
using System.Text.Json;

namespace GeoAssets.ApiTests;

// TC-28, Origin part (T-03, Refs #17): unsafe requests from a foreign Origin → 403 csrf.
public sealed class OriginCheckTests(ApiFactory factory) : IClassFixture<ApiFactory>
{
    [Fact]
    public async Task Foreign_origin_is_refused_with_403_csrf()
    {
        using var client = factory.CreateClient();
        using var req = new HttpRequestMessage(HttpMethod.Post, "/api/test/echo") { Content = JsonContent.Create(new { }) };
        req.Headers.Add("Origin", "https://evil.example");

        using var res = await client.SendAsync(req);

        Assert.Equal(HttpStatusCode.Forbidden, res.StatusCode);
        using var json = JsonDocument.Parse(await res.Content.ReadAsStringAsync());
        Assert.Equal("csrf", json.RootElement.GetProperty("error").GetProperty("type").GetString());
    }

    [Fact]
    public async Task Cross_site_fetch_metadata_is_refused()
    {
        using var client = factory.CreateClient();
        using var req = new HttpRequestMessage(HttpMethod.Post, "/api/test/echo") { Content = JsonContent.Create(new { }) };
        req.Headers.Add("Sec-Fetch-Site", "cross-site");

        using var res = await client.SendAsync(req);
        Assert.Equal(HttpStatusCode.Forbidden, res.StatusCode);
    }

    [Fact]
    public async Task Same_origin_passes_the_origin_check()
    {
        using var client = factory.CreateClient();
        using var req = new HttpRequestMessage(HttpMethod.Post, "/api/test/echo") { Content = JsonContent.Create(new { }) };
        req.Headers.Add("Origin", client.BaseAddress!.GetLeftPart(UriPartial.Authority));

        using var res = await client.SendAsync(req);
        Assert.Equal(HttpStatusCode.OK, res.StatusCode);
    }
}
