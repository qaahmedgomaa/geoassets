using GeoAssets.Application.Abstractions;
using GeoAssets.Application.Domain;

namespace GeoAssets.Data.Images;

/// <summary>
/// Image files on disk (ADR-06, technical-spec 4.5): DataDir/tmp/&lt;guid&gt;.&lt;ext&gt; (+ _thumb) until attached,
/// then DataDir/images. File names are built only from a GUID and a fixed extension — never from client text.
/// </summary>
public sealed class FileImageStore : IImageStore
{
    private readonly string _tmp;
    private readonly string _images;

    public FileImageStore(string dataDir)
    {
        _tmp = Directory.CreateDirectory(Path.Combine(dataDir, "tmp")).FullName;
        _images = Directory.CreateDirectory(Path.Combine(dataDir, "images")).FullName;
    }

    public string TempFolder => _tmp;

    public string ImagesFolder => _images;

    public static string Ext(ImageType type) => type == ImageType.Png ? "png" : "jpg";

    public static string FileName(Guid id, ImageType type, bool thumbnail = false) =>
        $"{id:D}{(thumbnail ? "_thumb" : "")}.{Ext(type)}";

    public ImageType? FindUpload(Guid uploadId)
    {
        foreach (var type in new[] { ImageType.Jpeg, ImageType.Png })
        {
            if (File.Exists(Path.Combine(_tmp, FileName(uploadId, type))) && File.Exists(Path.Combine(_tmp, FileName(uploadId, type, thumbnail: true))))
                return type;
        }
        return null;
    }

    public void Attach(Guid uploadId, ImageType type)
    {
        foreach (var thumb in new[] { false, true })
        {
            var name = FileName(uploadId, type, thumb);
            File.Move(Path.Combine(_tmp, name), Path.Combine(_images, name), overwrite: true);
        }
    }

    public void Delete(Guid imageKey, ImageType type)
    {
        foreach (var thumb in new[] { false, true })
        {
            var path = Path.Combine(_images, FileName(imageKey, type, thumb));
            if (File.Exists(path)) File.Delete(path);
        }
    }

    public Guid SaveUpload(ProcessedImage image)
    {
        ArgumentNullException.ThrowIfNull(image);
        var id = Guid.NewGuid();
        File.WriteAllBytes(Path.Combine(_tmp, FileName(id, image.Type, thumbnail: true)), image.Thumbnail);
        File.WriteAllBytes(Path.Combine(_tmp, FileName(id, image.Type)), image.Image);
        return id;
    }

    public string? PathOf(Guid imageKey, ImageType type, bool thumbnail)
    {
        var path = Path.Combine(_images, FileName(imageKey, type, thumbnail));
        return File.Exists(path) ? path : null;
    }

    public int DeleteExpiredUploads(DateTime olderThanUtc)
    {
        var n = 0;
        foreach (var file in Directory.EnumerateFiles(_tmp))
        {
            if (File.GetLastWriteTimeUtc(file) >= olderThanUtc) continue;
            File.Delete(file);
            n++;
        }
        return n;
    }
}
