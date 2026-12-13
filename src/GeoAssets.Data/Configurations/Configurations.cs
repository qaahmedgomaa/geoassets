using GeoAssets.Application.Domain;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace GeoAssets.Data;

// Keys, constraints and indexes (technical-spec 4.2): the database enforces the rules too.

internal sealed class UserConfiguration : IEntityTypeConfiguration<User>
{
    public void Configure(EntityTypeBuilder<User> b)
    {
        b.ToTable("users", t => t.HasCheckConstraint("ck_users_role", "role IN ('ADMIN','VIEWER')"));
        b.HasKey(x => x.Id).HasName("pk_users");
        b.Property(x => x.FullName).HasMaxLength(100).IsRequired();
        b.Property(x => x.Username).HasMaxLength(50).IsRequired();
        b.Property(x => x.UsernameKey).HasMaxLength(200).IsRequired();
        b.Property(x => x.PasswordHash).HasMaxLength(200).IsRequired();
        b.Property(x => x.Role).HasConversion(EnumText.RoleConverter).HasMaxLength(10).IsRequired();
        b.HasIndex(x => x.UsernameKey).IsUnique().HasDatabaseName("ux_users_username_key");      // BR-22
    }
}

internal sealed class SessionConfiguration : IEntityTypeConfiguration<Session>
{
    public void Configure(EntityTypeBuilder<Session> b)
    {
        b.ToTable("sessions");
        b.HasKey(x => x.Id).HasName("pk_sessions");
        b.Property(x => x.Id).HasMaxLength(64);
        b.Property(x => x.Ticket).IsRequired();
        b.HasOne(x => x.User).WithMany().HasForeignKey(x => x.UserId)
            .OnDelete(DeleteBehavior.Cascade).HasConstraintName("fk_sessions_user_id");
        b.HasIndex(x => x.UserId).HasDatabaseName("ix_sessions_user_id");
        b.HasIndex(x => x.ExpiresUtc).HasDatabaseName("ix_sessions_expires_utc");
    }
}

internal sealed class CategoryConfiguration : IEntityTypeConfiguration<Category>
{
    public void Configure(EntityTypeBuilder<Category> b)
    {
        b.ToTable("categories");
        b.HasKey(x => x.Id).HasName("pk_categories");
        b.Property(x => x.NameAr).HasMaxLength(50).IsRequired();
        b.Property(x => x.NameEn).HasMaxLength(50).IsRequired();
        b.Property(x => x.NameArKey).HasMaxLength(200).IsRequired();
        b.Property(x => x.NameEnKey).HasMaxLength(200).IsRequired();
        b.HasIndex(x => x.NameArKey).IsUnique().HasDatabaseName("ux_categories_name_ar_key");   // BR-15
        b.HasIndex(x => x.NameEnKey).IsUnique().HasDatabaseName("ux_categories_name_en_key");
    }
}

internal sealed class AssetConfiguration(bool isSqlite) : IEntityTypeConfiguration<Asset>
{
    public void Configure(EntityTypeBuilder<Asset> b)
    {
        b.ToTable("assets", t =>
        {
            t.HasCheckConstraint("ck_assets_status", "status IN ('GOOD','NEEDS_MAINTENANCE','OUT_OF_SERVICE')"); // BR-02
            t.HasCheckConstraint("ck_assets_latitude", "latitude BETWEEN -90 AND 90");                             // REQ-MAP-01
            t.HasCheckConstraint("ck_assets_longitude", "longitude BETWEEN -180 AND 180");
            t.HasCheckConstraint("ck_assets_image_type", "image_type IS NULL OR image_type IN ('jpeg','png')");  // BR-03
        });
        b.HasKey(x => x.Id).HasName("pk_assets");
        b.Property(x => x.AssetNumber).HasMaxLength(20).IsRequired();
        b.Property(x => x.Name).HasMaxLength(100).IsRequired();
        b.Property(x => x.NameKey).HasMaxLength(400).IsRequired();
        b.Property(x => x.Status).HasConversion(EnumText.StatusConverter).HasMaxLength(20).IsRequired();
        b.Property(x => x.Notes).HasMaxLength(1000);
        b.Property(x => x.ImageType).HasConversion(EnumText.ImageTypeConverter).HasMaxLength(10);
        b.HasOne(x => x.Category).WithMany().HasForeignKey(x => x.CategoryId)
            .OnDelete(DeleteBehavior.Restrict).HasConstraintName("fk_assets_category_id");          // BR-11
        b.HasIndex(x => x.AssetNumber).IsUnique().HasDatabaseName("ux_assets_asset_number");      // BR-01
        b.HasIndex(x => new { x.IsArchived, x.RegistrationDate, x.Id })
            .IsDescending(false, true, true).HasDatabaseName("ix_assets_list");                    // newest first (D-29)
        if (isSqlite)
        {
            b.HasIndex(x => new { x.CategoryId, x.Latitude, x.Longitude })
                .HasFilter("is_archived = 0").HasDatabaseName("ix_assets_nearby");                 // ADR-04
        }
        else
        {
            // Oracle has no filtered index (technical-spec 4.3); built and tested in T-34.
            b.HasIndex(x => new { x.CategoryId, x.IsArchived, x.Latitude, x.Longitude }).HasDatabaseName("ix_assets_nearby");
        }
        b.HasIndex(x => new { x.IsArchived, x.Status }).HasDatabaseName("ix_assets_status");
        b.HasIndex(x => x.CategoryId).HasDatabaseName("ix_assets_category");
    }
}

internal sealed class CounterConfiguration : IEntityTypeConfiguration<Counter>
{
    public void Configure(EntityTypeBuilder<Counter> b)
    {
        b.ToTable("counters");
        b.HasKey(x => x.Name).HasName("pk_counters");
        b.Property(x => x.Name).HasMaxLength(30);
        b.HasData(new Counter { Name = Counter.AssetNumber, Value = 0 });
    }
}
