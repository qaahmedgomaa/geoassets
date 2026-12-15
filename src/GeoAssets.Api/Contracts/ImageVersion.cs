using System.Security.Cryptography;

namespace GeoAssets.Api.Contracts;

/// <summary>
/// #27 (D-84): changes exactly when the photo changes (each photo has a new key); 12 hex characters of a SHA-256 of the
/// key, so the storage name is not shown. The front end puts it in the image URL (?v=). Used by the asset details and
/// the map data (popup thumbnail, T-23).
/// </summary>
public static class ImageVersion
{
    public static string? Of(Guid? key) =>
        key is { } k ? Convert.ToHexStringLower(SHA256.HashData(k.ToByteArray()))[..12] : null;
}
