using GeoAssets.Application.Abstractions;
using GeoAssets.Application.Domain;
using GeoAssets.Application.Errors;

namespace GeoAssets.Application.Services;

/// <summary>F-05 asset photo (REQ-AST-07, BR-03, ADR-06): pre-upload and image reading for logged-in users.</summary>
public sealed class ImageService(IImageProcessor processor, IImageStore store, IAssetRepository assets)
{
    public const long MaxBytes = 5_242_880;   // 5 MB (BR-03, P-12)

    /// <summary>Validates and stores an upload; returns its ID. Invalid → 400 MSG-08 on field "file".</summary>
    public Guid Upload(Stream content, long length)
    {
        ArgumentNullException.ThrowIfNull(content);
        if (length <= 0 || length > MaxBytes) throw Invalid();
        var image = processor.Process(content) ?? throw Invalid();
        return store.SaveUpload(image);
    }

    /// <summary>Path and type of an active asset's image or thumbnail; 404 when archived, unknown or without image.</summary>
    public async Task<(string Path, ImageType Type)> FindAsync(int assetId, bool thumbnail, CancellationToken ct = default)
    {
        var asset = await assets.GetActiveAsync(assetId, ct);
        if (asset?.ImageKey is { } key && asset.ImageType is { } type && store.PathOf(key, type, thumbnail) is { } path) return (path, type);
        throw new NotFoundException();
    }

    private static ValidationException Invalid() => new([new FieldError("file", "MSG-08")]);
}
