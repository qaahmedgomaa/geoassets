using GeoAssets.Application.Domain;
using GeoAssets.Data.Images;
using GeoAssets.Tests.Fixtures;
using SkiaSharp;

namespace GeoAssets.UnitTests;

// T-17 (Refs #27): TC-13 — SkiaSharp pipeline (ADR-06; BR-03, NFR-08).
public sealed class ImagePipelineTests
{
    private readonly SkiaImageProcessor _p = new();

    private ProcessedImageCheck Run(byte[] file)
    {
        using var s = new MemoryStream(file);
        var r = _p.Process(s);
        return new ProcessedImageCheck(r);
    }

    private sealed record ProcessedImageCheck(Application.Abstractions.ProcessedImage? Result);

    [Fact]
    public void Jpeg_and_png_are_accepted_and_keep_their_format()
    {
        Assert.Equal(ImageType.Jpeg, Run(ImageFixtures.Jpeg()).Result!.Type);
        Assert.Equal(ImageType.Png, Run(ImageFixtures.Png()).Result!.Type);
    }

    [Fact]
    public void Gif_pdf_named_jpg_corrupt_and_empty_files_are_refused()
    {
        Assert.Null(Run(ImageFixtures.Gif()).Result);
        Assert.Null(Run(ImageFixtures.PdfNamedJpg()).Result);
        Assert.Null(Run(ImageFixtures.CorruptJpeg()).Result);
        Assert.Null(Run([]).Result);
    }

    [Fact] // refused from the header, before decoding (40 MP limit)
    public void Pixel_bomb_is_refused_before_decoding()
    {
        Assert.Null(Run(ImageFixtures.PngHeaderOnly(10_000, 5_000)).Result);   // 50 MP
        Assert.True(SkiaImageProcessor.TooManyPixels(10_000, 5_000));
        Assert.False(SkiaImageProcessor.TooManyPixels(8_000, 5_000));         // 40 MP exactly is allowed
    }

    [Fact] // EXIF / GPS removed; EXIF orientation applied
    public void Exif_and_gps_are_removed_and_the_photo_comes_out_upright()
    {
        var input = ImageFixtures.WithExif(ImageFixtures.Jpeg(40, 20), orientation: 6); // 6 = rotate 90° clockwise to display
        Assert.True(ImageFixtures.ContainsAscii(input, "Exif"));
        using (var codec = SKCodec.Create(new MemoryStream(input))) Assert.Equal(SKEncodedOrigin.RightTop, codec.EncodedOrigin);

        var r = Run(input).Result!;

        Assert.False(ImageFixtures.ContainsAscii(r.Image, "Exif"));
        Assert.False(ImageFixtures.ContainsAscii(r.Thumbnail, "Exif"));
        using var bmp = SKBitmap.Decode(r.Image);
        Assert.Equal((20, 40), (bmp.Width, bmp.Height));                        // upright: portrait
        var top = bmp.GetPixel(10, 5);
        var bottom = bmp.GetPixel(10, 35);
        Assert.True(top.Red > 200 && top.Blue < 80, $"top {top}");             // the left (red) half is now on top
        Assert.True(bottom.Blue > 200 && bottom.Red < 80, $"bottom {bottom}");
    }

    [Fact]
    public void Thumbnail_longest_side_is_at_most_320_px()
    {
        var r = Run(ImageFixtures.Jpeg(1000, 500)).Result!;
        using var thumb = SKBitmap.Decode(r.Thumbnail);
        Assert.Equal((320, 160), (thumb.Width, thumb.Height));
        var small = Run(ImageFixtures.Png(100, 50)).Result!;
        using var smallThumb = SKBitmap.Decode(small.Thumbnail);
        Assert.Equal((100, 50), (smallThumb.Width, smallThumb.Height));         // never enlarged
    }

    [Fact] // tmp uploads expire after 1 hour (ADR-06 step 6)
    public void Expired_uploads_are_deleted()
    {
        var dir = Path.Combine(Path.GetTempPath(), "ga-img-" + Guid.NewGuid().ToString("N"));
        try
        {
            var store = new FileImageStore(dir);
            var r = Run(ImageFixtures.Jpeg()).Result!;
            var old = store.SaveUpload(r);
            var fresh = store.SaveUpload(r);
            foreach (var f in Directory.GetFiles(store.TempFolder, old.ToString("D") + "*"))
                File.SetLastWriteTimeUtc(f, DateTime.UtcNow.AddMinutes(-61));

            store.DeleteExpiredUploads(DateTime.UtcNow.AddHours(-1));

            Assert.Null(store.FindUpload(old));
            Assert.Equal(ImageType.Jpeg, store.FindUpload(fresh));
        }
        finally
        {
            Directory.Delete(dir, recursive: true);
        }
    }
}
