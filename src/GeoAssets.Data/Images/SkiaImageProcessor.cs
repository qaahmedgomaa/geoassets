using GeoAssets.Application.Abstractions;
using GeoAssets.Application.Domain;
using SkiaSharp;

namespace GeoAssets.Data.Images;

/// <summary>
/// ADR-06 steps 1–4 with SkiaSharp: format by content (JPEG / PNG only), pixel limit read from the header before
/// decoding, EXIF orientation applied, re-encoded from pixels (no EXIF / GPS / device data), thumbnail ≤ 320 px.
/// </summary>
public sealed class SkiaImageProcessor : IImageProcessor
{
    public const long MaxPixels = 40_000_000;   // 40 MP (ADR-06)
    public const int ThumbnailMax = 320;
    private const int JpegQuality = 85;

    public static bool TooManyPixels(int width, int height) => (long)width * height > MaxPixels;

    public ProcessedImage? Process(Stream content)
    {
        ArgumentNullException.ThrowIfNull(content);
        using var buffer = new MemoryStream();
        content.CopyTo(buffer);
        if (buffer.Length == 0) return null;
        buffer.Position = 0;

        using var codec = SKCodec.Create(buffer);
        if (codec is null) return null;
        var type = codec.EncodedFormat switch
        {
            SKEncodedImageFormat.Jpeg => ImageType.Jpeg,
            SKEncodedImageFormat.Png => ImageType.Png,
            _ => (ImageType?)null,
        };
        if (type is null || codec.Info.Width <= 0 || codec.Info.Height <= 0 || TooManyPixels(codec.Info.Width, codec.Info.Height))
            return null;                                                     // before decoding

        var info = new SKImageInfo(codec.Info.Width, codec.Info.Height, SKColorType.Rgba8888, SKAlphaType.Premul);
        using var decoded = new SKBitmap(info);
        var result = codec.GetPixels(info, decoded.GetPixels());
        if (result != SKCodecResult.Success) return null;                    // corrupt or truncated

        using var upright = Orient(decoded, codec.EncodedOrigin);
        var format = type == ImageType.Png ? SKEncodedImageFormat.Png : SKEncodedImageFormat.Jpeg;
        var quality = type == ImageType.Png ? 100 : JpegQuality;
        using var thumb = Thumbnail(upright);
        return new ProcessedImage(type.Value, Encode(upright, format, quality), Encode(thumb, format, quality));
    }

    private static byte[] Encode(SKBitmap bmp, SKEncodedImageFormat format, int quality)
    {
        using var image = SKImage.FromBitmap(bmp);
        using var data = image.Encode(format, quality);
        return data.ToArray();
    }

    private static SKBitmap Thumbnail(SKBitmap src)
    {
        var scale = Math.Min(1.0, (double)ThumbnailMax / Math.Max(src.Width, src.Height));
        var w = Math.Max(1, (int)Math.Round(src.Width * scale));
        var h = Math.Max(1, (int)Math.Round(src.Height * scale));
        if (w == src.Width && h == src.Height) return src.Copy();
        return src.Resize(new SKImageInfo(w, h, src.ColorType, src.AlphaType), new SKSamplingOptions(SKCubicResampler.Mitchell));
    }

    /// <summary>Applies the EXIF orientation so the stored pixels are upright (ADR-06 step 3).</summary>
    private static SKBitmap Orient(SKBitmap src, SKEncodedOrigin origin)
    {
        var swap = origin is SKEncodedOrigin.LeftTop or SKEncodedOrigin.RightTop or SKEncodedOrigin.RightBottom or SKEncodedOrigin.LeftBottom;
        var (w, h) = swap ? (src.Height, src.Width) : (src.Width, src.Height);
        var dst = new SKBitmap(new SKImageInfo(w, h, src.ColorType, src.AlphaType));
        using var canvas = new SKCanvas(dst);
        switch (origin)
        {
            case SKEncodedOrigin.TopRight: canvas.Scale(-1, 1, w / 2f, 0); break;
            case SKEncodedOrigin.BottomRight: canvas.RotateDegrees(180, w / 2f, h / 2f); break;
            case SKEncodedOrigin.BottomLeft: canvas.Scale(1, -1, 0, h / 2f); break;
            case SKEncodedOrigin.LeftTop: canvas.Translate(w, 0); canvas.RotateDegrees(90); canvas.Scale(1, -1, 0, w / 2f); break;
            case SKEncodedOrigin.RightTop: canvas.Translate(w, 0); canvas.RotateDegrees(90); break;
            case SKEncodedOrigin.RightBottom: canvas.Translate(0, h); canvas.RotateDegrees(-90); canvas.Scale(1, -1, 0, w / 2f); break;
            case SKEncodedOrigin.LeftBottom: canvas.Translate(0, h); canvas.RotateDegrees(-90); break;
            default: break;
        }
        using var image = SKImage.FromBitmap(src);
        canvas.DrawImage(image, 0, 0, new SKSamplingOptions(SKFilterMode.Nearest)); // 90° steps: no resampling needed
        return dst;
    }
}
