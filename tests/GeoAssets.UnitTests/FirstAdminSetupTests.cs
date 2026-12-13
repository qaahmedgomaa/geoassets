using GeoAssets.Application.Abstractions;
using GeoAssets.Application.Domain;
using GeoAssets.Application.Errors;
using GeoAssets.Application.Services;
using Microsoft.Extensions.Time.Testing;
using NSubstitute;

namespace GeoAssets.UnitTests;

// T-06 (Refs #20): `setup` creates the first Admin only when no Admin exists (BR-10, BR-18).
public sealed class FirstAdminSetupTests
{
    private readonly IUserRepository _users = Substitute.For<IUserRepository>();
    private readonly IPasswordHasher _hasher = Substitute.For<IPasswordHasher>();
    private readonly FakeTimeProvider _clock = new(new DateTimeOffset(2026, 12, 13, 8, 0, 0, TimeSpan.Zero));

    private AuthService Service() => new(_users, _hasher, _clock);

    [Fact]
    public async Task Creates_the_first_admin_with_key_and_hash()
    {
        _users.AnyAdminAsync().Returns(false);
        _hasher.Hash("Riyadh2026!").Returns("HASH");

        await Service().CreateFirstAdminAsync(" Admin ", "مدير النظام", "Riyadh2026!");

        await _users.Received(1).AddAsync(Arg.Is<User>(u =>
            u.Username == "Admin" && u.UsernameKey == "admin" && u.FullName == "مدير النظام" &&
            u.PasswordHash == "HASH" && u.Role == Role.Admin && u.IsActive));
    }

    [Fact]
    public async Task Refuses_when_an_admin_already_exists()
    {
        _users.AnyAdminAsync().Returns(true);
        await Assert.ThrowsAsync<RuleException>(() => Service().CreateFirstAdminAsync("admin2", "X", "Riyadh2026!"));
        await _users.DidNotReceiveWithAnyArgs().AddAsync(default!);
    }

    [Theory]
    [InlineData("", "Name", "Riyadh2026!")]          // username missing
    [InlineData("admin", "", "Riyadh2026!")]         // full name missing
    [InlineData("admin", "Name", "short7!")]         // password < 8
    public async Task Refuses_invalid_input(string username, string fullName, string password)
    {
        _users.AnyAdminAsync().Returns(false);
        await Assert.ThrowsAsync<ValidationException>(() => Service().CreateFirstAdminAsync(username, fullName, password));
    }
}
