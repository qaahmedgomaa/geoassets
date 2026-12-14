using GeoAssets.Application.Domain;

namespace GeoAssets.Application.Abstractions;

/// <summary>Image files (ADR-06, technical-spec 4.5): validated uploads in DataDir/tmp, attached images in DataDir/images.</summary>
public interface IImageStore
{
    /// <summary>Type of a validated upload that is not attached yet; null when unknown or expired.</summary>
    ImageType? FindUpload(Guid uploadId);

    /// <summary>Moves the upload (image + thumbnail) to the images folder; the upload ID becomes the image key.</summary>
    void Attach(Guid uploadId, ImageType type);

    /// <summary>Deletes an attached image and its thumbnail (missing files are ignored).</summary>
    void Delete(Guid imageKey, ImageType type);
}
