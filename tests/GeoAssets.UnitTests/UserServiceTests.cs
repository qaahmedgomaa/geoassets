using GeoAssets.Application.Abstractions;
using GeoAssets.Application.Domain;
using GeoAssets.Application.Errors;
using GeoAssets.Application.Services;
using Microsoft.Extensions.Time.Testing;
using NSubstitute;

namespace GeoAssets.UnitTests;

// TC-15 (BR-18) and BR-17 with mocked repositories — T-07, Refs #21.
public sealed class UserServiceTests
{
    private readonly IUserRepository _users = Substitute.For<IUserRepository>();
    private readonly IUnitOfWork _uow = Substitute.For<IUnitOfWork>();
    private readonly IPasswordHasher _hasher = Substitute.For<IPasswordHasher>();
    private readonly FakeTimeProvider _clock = new(new DateTimeOffset(2026, 12, 13, 8, 0, 0, TimeSpan.Zero));

    private UserService Service()
    {
        _uow.BeginAsync(Arg.Any<CancellationToken>()).Returns(Substitute.For<ITransactionScope>());
        return new UserService(_users, _uow, _hasher, _clock);
    }

    private static User Admin(int id) => new() { Id = id, Username = $"a{id}", UsernameKey = $"a{id}", FullName = "A", Role = Role.Admin, IsActive = true };

    [Fact]
    public async Task Deactivating_an_admin_is_refused_when_no_other_active_admin_remains()
    {
        var svc = Service();
        _users.GetForUpdateAsync(5).Returns(Admin(5));
        _users.CountActiveAdminsExceptAsync(5).Returns(0);

        var ex = await Assert.ThrowsAsync<RuleException>(() => svc.DeactivateAsync(actorId: 1, targetId: 5));
        Assert.Equal("MSG-24", ex.Code);
    }

    [Fact]
    public async Task Deactivating_an_admin_is_allowed_when_one_other_active_admin_remains()
    {
        var svc = Service();
        _users.GetForUpdateAsync(5).Returns(Admin(5));
        _users.CountActiveAdminsExceptAsync(5).Returns(1);

        await svc.DeactivateAsync(actorId: 1, targetId: 5);

        await _users.Received(1).DeleteSessionsAsync(5, Arg.Any<CancellationToken>());
    }

    [Fact]
    public async Task Demoting_the_last_active_admin_is_refused()
    {
        var svc = Service();
        _users.GetForUpdateAsync(5).Returns(Admin(5));
        _users.CountActiveAdminsExceptAsync(5).Returns(0);

        var ex = await Assert.ThrowsAsync<RuleException>(() => svc.UpdateAsync(1, 5, new UserChanges(Role: Role.Viewer)));
        Assert.Equal("MSG-24", ex.Code);
    }

    [Fact]
    public async Task Own_role_and_own_deactivation_are_refused_MSG_23()
    {
        var svc = Service();
        _users.GetForUpdateAsync(1).Returns(Admin(1));
        Assert.Equal("MSG-23", (await Assert.ThrowsAsync<RuleException>(() => svc.DeactivateAsync(1, 1))).Code);
        Assert.Equal("MSG-23", (await Assert.ThrowsAsync<RuleException>(() => svc.UpdateAsync(1, 1, new UserChanges(Role: Role.Viewer)))).Code);
    }

    [Fact]
    public async Task Deactivating_a_viewer_does_not_need_another_admin()
    {
        var svc = Service();
        var viewer = Admin(7);
        viewer.Role = Role.Viewer;
        _users.GetForUpdateAsync(7).Returns(viewer);

        await svc.DeactivateAsync(1, 7);
        await _users.DidNotReceive().CountActiveAdminsExceptAsync(Arg.Any<int>(), Arg.Any<CancellationToken>());
    }
}
