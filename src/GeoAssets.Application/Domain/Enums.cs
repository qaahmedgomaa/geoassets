namespace GeoAssets.Application.Domain;

/// <summary>User role (BR-12). Stored as text 'ADMIN' / 'VIEWER'.</summary>
public enum Role { Admin, Viewer }

/// <summary>Asset condition (BR-02). Stored as 'GOOD' / 'NEEDS_MAINTENANCE' / 'OUT_OF_SERVICE'.</summary>
public enum AssetStatus { Good, NeedsMaintenance, OutOfService }

/// <summary>Stored image format (BR-03, ADR-06). Stored as 'jpeg' / 'png'.</summary>
public enum ImageType { Jpeg, Png }
