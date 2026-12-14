using GeoAssets.Application.Domain;

namespace GeoAssets.Application.Abstractions;

/// <summary>Image files (ADR-06, technical-spec 4.5): validated uploads in DataDir/tmp, attached images in DataDir/images.</summary>
/// <summary>A validated, re-encoded image and its thumbnail (ADR-06 steps 1–4).</summary>
public sealed record ProcessedImage(ImageType Type, byte[] Image, byte[] Thumbnail);

/// <summary>Image validation and processing port (SkiaSharp in GeoAssets.Data, technical-spec 1.2).</summary>
public interface IImageProcessor
{
    /// <summary>Null when the content is not a readable JPEG / PNG or has more than 40 MP.</summary>
    ProcessedImage? Process(Stream content);
}

public interface IImageStore
{
    /// <summary>Stores a processed upload in DataDir/tmp under a new random ID (ADR-06 step 5).</summary>
    Guid SaveUpload(ProcessedImage image);

    /// <summary>Full path of an attached image or thumbnail; null when the file is missing.</summary>
    string? PathOf(Guid imageKey, ImageType type, bool thumbnail);

    /// <summary>Deletes uploads not attached before <paramref name="olderThanUtc"/> (kept 1 hour, P-07).</summary>
    int DeleteExpiredUploads(DateTime olderThanUtc);

    /// <summary>Type of a validated upload that is not attached yet; null when unknown or expired.</summary>
    ImageType? FindUpload(Guid uploadId);

    /// <summary>Moves the upload (image + thumbnail) to the images folder; the upload ID becomes the image key.</summary>
    void Attach(Guid uploadId, ImageType type);

    /// <summary>Deletes an attached image and its thumbnail (missing files are ignored).</summary>
    void Delete(Guid imageKey, ImageType type);
}
