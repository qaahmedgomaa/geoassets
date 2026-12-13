using GeoAssets.Application.Abstractions;
using GeoAssets.Application.Domain;
using GeoAssets.Application.Errors;
using GeoAssets.Application.Rules;

namespace GeoAssets.Application.Services;

/// <summary>F-03 categories (REQ-CAT-01 … 04): both names required, unique per language (BR-15); no delete when used (BR-11).</summary>
public sealed class CategoryService(ICategoryRepository categories, IUnitOfWork uow, TimeProvider clock)
{
    public Task<IReadOnlyList<Category>> ListAsync(CancellationToken ct = default) => categories.ListAsync(ct);

    public async Task<Category> CreateAsync(string? nameAr, string? nameEn, CancellationToken ct = default)
    {
        var (ar, en) = Validate(nameAr, nameEn);
        await using var tx = await uow.BeginAsync(ct);
        await CheckUniqueAsync(ar, en, null, ct);
        var now = clock.GetUtcNow().UtcDateTime;
        var category = new Category
        {
            NameAr = ar,
            NameEn = en,
            NameArKey = TextRules.NameKey(ar),
            NameEnKey = TextRules.NameKey(en),
            CreatedAtUtc = now,
            UpdatedAtUtc = now,
        };
        await categories.AddAsync(category, ct);
        await tx.CommitAsync(ct);
        return category;
    }

    public async Task<Category> RenameAsync(int id, string? nameAr, string? nameEn, CancellationToken ct = default)
    {
        var (ar, en) = Validate(nameAr, nameEn);
        await using var tx = await uow.BeginAsync(ct);
        var category = await categories.GetForUpdateAsync(id, ct) ?? throw new NotFoundException();
        await CheckUniqueAsync(ar, en, id, ct);
        category.NameAr = ar;
        category.NameEn = en;
        category.NameArKey = TextRules.NameKey(ar);
        category.NameEnKey = TextRules.NameKey(en);
        category.UpdatedAtUtc = clock.GetUtcNow().UtcDateTime;
        await categories.SaveAsync(ct);
        await tx.CommitAsync(ct);
        return category;
    }

    public async Task DeleteAsync(int id, CancellationToken ct = default)
    {
        await using var tx = await uow.BeginAsync(ct);
        var category = await categories.GetForUpdateAsync(id, ct) ?? throw new NotFoundException();
        if (await categories.IsUsedAsync(id, ct)) throw new RuleException("MSG-19");   // BR-11 (archived included)
        await categories.RemoveAsync(category, ct);
        await tx.CommitAsync(ct);
    }

    private static (string Ar, string En) Validate(string? nameAr, string? nameEn)
    {
        var errors = new List<FieldError>();
        var ar = Check(nameAr, "nameAr", errors);
        var en = Check(nameEn, "nameEn", errors);
        if (errors.Count > 0) throw new ValidationException(errors);
        return (ar!, en!);
    }

    private static string? Check(string? value, string field, List<FieldError> errors)
    {
        var clean = TextRules.Clean(value);
        if (clean is null) errors.Add(new FieldError(field, "MSG-01"));
        else if (!TextRules.FitsMax(clean, Limits.CategoryNameMax))
            errors.Add(new FieldError(field, "MSG-02", new Dictionary<string, object> { ["n"] = Limits.CategoryNameMax }));
        return clean;
    }

    private async Task CheckUniqueAsync(string ar, string en, int? exceptId, CancellationToken ct)
    {
        var errors = new List<FieldError>();
        if (await categories.NameArTakenAsync(TextRules.NameKey(ar), exceptId, ct)) errors.Add(new FieldError("nameAr", "MSG-18"));
        if (await categories.NameEnTakenAsync(TextRules.NameKey(en), exceptId, ct)) errors.Add(new FieldError("nameEn", "MSG-18"));
        if (errors.Count > 0) throw new ValidationException(errors);
    }
}
