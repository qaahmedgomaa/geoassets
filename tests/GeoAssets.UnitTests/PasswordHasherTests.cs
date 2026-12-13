using System.Buffers.Binary;
using GeoAssets.Application.Abstractions;
using GeoAssets.Data.Security;

namespace GeoAssets.UnitTests;

// TC-03 (NFR-07, BR-22) — T-04, Refs #18: production settings PBKDF2-HMAC-SHA512, 210,000 iterations.
public sealed class PasswordHasherTests
{
    private readonly IdentityPasswordHasher _hasher = new();

    [Fact]
    public void Hash_verifies_and_stores_210000_iterations_with_sha512()
    {
        var hash = _hasher.Hash("Correct-Horse-1");
        var bytes = Convert.FromBase64String(hash);

        Assert.Equal(0x01, bytes[0]);                                                   // format V3
        Assert.Equal(2u, BinaryPrimitives.ReadUInt32BigEndian(bytes.AsSpan(1, 4)));      // 2 = HMACSHA512
        Assert.Equal(210_000u, BinaryPrimitives.ReadUInt32BigEndian(bytes.AsSpan(5, 4)));
        Assert.Equal(PasswordCheck.Success, _hasher.Verify(hash, "Correct-Horse-1"));
    }

    [Theory]
    [InlineData("correct-horse-1")]
    [InlineData("CORRECT-HORSE-1")]
    [InlineData(" Correct-Horse-1")]   // passwords are never trimmed
    [InlineData("")]
    public void Wrong_or_wrong_case_password_is_refused(string attempt) =>
        Assert.Equal(PasswordCheck.Failed, _hasher.Verify(_hasher.Hash("Correct-Horse-1"), attempt));

    [Fact]
    public void Hash_with_fewer_iterations_still_verifies_and_asks_for_rehash()
    {
        var old = new IdentityPasswordHasher(iterations: 100_000).Hash("Correct-Horse-1");
        Assert.Equal(PasswordCheck.SuccessRehashNeeded, _hasher.Verify(old, "Correct-Horse-1"));
    }

    [Fact]
    public void Same_password_gets_a_different_salt_each_time() =>
        Assert.NotEqual(_hasher.Hash("Correct-Horse-1"), _hasher.Hash("Correct-Horse-1"));

    [Fact]
    public void Garbage_hash_is_a_failed_check_not_an_exception() =>
        Assert.Equal(PasswordCheck.Failed, _hasher.Verify("not-a-hash", "x"));
}
