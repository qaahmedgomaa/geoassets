using GeoAssets.Application.Abstractions;
using GeoAssets.Application.Domain;
using GeoAssets.Application.Errors;
using GeoAssets.Application.Rules;

namespace GeoAssets.Application.Services;

/// <summary>Asset fields as sent by the API. <c>RemoveImage</c> is used on edit only.</summary>
public sealed record AssetInput(
    string? Name, int? CategoryId, string? Status, double? Latitude, double? Longitude, string? Notes,
    string? ImageUploadId, bool ConfirmNearby, bool RemoveImage = false);

/// <summary>
/// F-04 asset records with the save sequence of technical-spec 5.5: 1 fields (all errors at once) → 2 boundary
/// (BR-16) → 3 nearby (BR-07 … BR-09, BR-21) → 4 save in one transaction (number BR-01, Riyadh date BR-14).
/// </summary>
public sealed class AssetService(
    IAssetRepository assets, ICounterRepository counters, IUnitOfWork uow, IBoundary boundary,
    NearbyService nearby, IImageStore images, TimeProvider clock)
{
    private sealed record Valid(string Name, int CategoryId, AssetStatus Status, double Lat, double Lon, string? Notes, (Guid Id, ImageType Type)? Upload);

    public async Task<Asset> GetAsync(int id, CancellationToken ct = default) =>
        await assets.GetActiveAsync(id, ct) ?? throw new NotFoundException("MSG-16");

    public async Task<int> CreateAsync(AssetInput input, CancellationToken ct = default)
    {
        ArgumentNullException.ThrowIfNull(input);
        await using var tx = await uow.BeginAsync(ct);
        var v = await ValidateAsync(input, ct);
        await CheckNearbyAsync(null, v, input.ConfirmNearby, ct);

        var now = clock.GetUtcNow().UtcDateTime;
        var asset = new Asset
        {
            AssetNumber = AssetNumber.Format(await counters.NextAssetNumberAsync(ct)),
            RegistrationDate = RiyadhDate.Today(clock),
            CreatedAtUtc = now,
        };
        Apply(asset, v, now);
        if (v.Upload is { } up)
        {
            images.Attach(up.Id, up.Type);
            (asset.ImageKey, asset.ImageType) = (up.Id, up.Type);
        }
        await assets.AddAsync(asset, ct);
        await tx.CommitAsync(ct);
        return asset.Id;
    }

    public async Task UpdateAsync(int id, AssetInput input, CancellationToken ct = default)
    {
        ArgumentNullException.ThrowIfNull(input);
        (Guid, ImageType)? oldImage = null;
        await using (var tx = await uow.BeginAsync(ct))
        {
            var asset = await assets.GetActiveForUpdateAsync(id, ct) ?? throw new NotFoundException("MSG-16");
            var v = await ValidateAsync(input, ct);
            await CheckNearbyAsync(asset, v, input.ConfirmNearby, ct);

            Apply(asset, v, clock.GetUtcNow().UtcDateTime);
            if (v.Upload is { } up || input.RemoveImage)
            {
                if (asset.ImageKey is { } key && asset.ImageType is { } type) oldImage = (key, type);
                (asset.ImageKey, asset.ImageType) = (null, null);
                if (v.Upload is { } nu)
                {
                    images.Attach(nu.Id, nu.Type);
                    (asset.ImageKey, asset.ImageType) = (nu.Id, nu.Type);
                }
            }
            await assets.SaveAsync(ct);
            await tx.CommitAsync(ct);
        }
        if (oldImage is { } old) images.Delete(old.Item1, old.Item2); // old files deleted after commit
    }

    /// <summary>Delete = archive (BR-04); the image is kept; no restore (BR-05).</summary>
    public async Task ArchiveAsync(int id, CancellationToken ct = default)
    {
        await using var tx = await uow.BeginAsync(ct);
        var asset = await assets.GetActiveForUpdateAsync(id, ct) ?? throw new NotFoundException("MSG-16");
        var now = clock.GetUtcNow().UtcDateTime;
        asset.IsArchived = true;
        asset.ArchivedAtUtc = now;
        asset.UpdatedAtUtc = now;
        await assets.SaveAsync(ct);
        await tx.CommitAsync(ct);
    }

    private static void Apply(Asset a, Valid v, DateTime now)
    {
        a.Name = v.Name;
        a.NameKey = TextRules.SearchKey(v.Name);
        a.CategoryId = v.CategoryId;
        a.Status = v.Status;
        a.Latitude = v.Lat;
        a.Longitude = v.Lon;
        a.Notes = v.Notes;
        a.UpdatedAtUtc = now;
    }

    private async Task CheckNearbyAsync(Asset? existing, Valid v, bool confirmed, CancellationToken ct)
    {
        if (confirmed || !NearbyService.NeedsCheck(existing, v.CategoryId, v.Lat, v.Lon)) return;
        var hits = await nearby.FindAsync(v.CategoryId, v.Lat, v.Lon, existing?.Id, ct);
        if (hits.Count > 0) throw new NearbyException(hits);
    }

    // Steps 1 (fields) and 2 (boundary).
    private async Task<Valid> ValidateAsync(AssetInput i, CancellationToken ct)
    {
        var errors = new List<FieldError>();
        var name = TextRules.Clean(i.Name);
        if (name is null) errors.Add(new FieldError("name", "MSG-01"));
        else if (!TextRules.FitsMax(name, Limits.AssetNameMax)) errors.Add(Max("name", Limits.AssetNameMax));

        if (i.CategoryId is not { } category || !await assets.CategoryExistsAsync(category, ct))
            errors.Add(new FieldError("categoryId", "MSG-01"));                              // DQ-11 (c)

        var status = StatusText.Parse(i.Status);
        if (status is null) errors.Add(new FieldError("status", "MSG-01"));

        if (i.Latitude is null || i.Longitude is null) errors.Add(new FieldError("location", "MSG-07"));

        var notes = TextRules.Clean(i.Notes);
        if (notes is not null && !TextRules.FitsMax(notes, Limits.NotesMax)) errors.Add(Max("notes", Limits.NotesMax));

        (Guid, ImageType)? upload = null;
        if (i.ImageUploadId is not null)
        {
            // Only a canonical GUID is accepted, so the value can never be a path (TC-88).
            if (Guid.TryParseExact(i.ImageUploadId, "D", out var id) && images.FindUpload(id) is { } type) upload = (id, type);
            else errors.Add(new FieldError("image", "MSG-08"));
        }
        if (errors.Count > 0) throw new ValidationException(errors);

        var lat = Math.Round(i.Latitude!.Value, 6);                                         // WGS 84, 6 decimals
        var lon = Math.Round(i.Longitude!.Value, 6);
        if (!boundary.Covers(lat, lon)) throw new ValidationException([new FieldError("location", "MSG-06")]); // BR-16
        return new Valid(name!, i.CategoryId!.Value, status!.Value, lat, lon, notes, upload);
    }

    private static FieldError Max(string field, int n) => new(field, "MSG-02", new Dictionary<string, object> { ["n"] = n });
}
