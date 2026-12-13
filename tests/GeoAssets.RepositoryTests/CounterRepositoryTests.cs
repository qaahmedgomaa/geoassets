using GeoAssets.Data.Repositories;

namespace GeoAssets.RepositoryTests;

// TC-16 (T-02, Refs #16, BR-01): the asset-number counter increments atomically and never repeats a number.
public sealed class CounterRepositoryTests(SqliteDatabase db) : IClassFixture<SqliteDatabase>
{
    [Fact]
    public async Task Next_numbers_increase_by_one_inside_a_committed_transaction()
    {
        var first = await NextCommittedAsync();
        var second = await NextCommittedAsync();
        Assert.Equal(first + 1, second);
    }

    [Fact]
    public async Task Parallel_creates_never_get_the_same_number()
    {
        var numbers = await Task.WhenAll(Enumerable.Range(0, 10).Select(_ => Task.Run(NextCommittedAsync)));
        Assert.Equal(numbers.Length, numbers.Distinct().Count());
    }

    [Fact]
    public async Task A_rolled_back_create_does_not_consume_a_number_and_numbers_never_go_back()
    {
        var before = await NextCommittedAsync();
        await using (var ctx = db.CreateContext())
        {
            var uow = new UnitOfWork(ctx);
            await using var tx = await uow.BeginAsync();
            await new CounterRepository(ctx).NextAssetNumberAsync();
            // no commit → rollback on dispose
        }
        var after = await NextCommittedAsync();
        Assert.Equal(before + 1, after);
    }

    private async Task<int> NextCommittedAsync()
    {
        await using var ctx = db.CreateContext();
        var uow = new UnitOfWork(ctx);
        await using var tx = await uow.BeginAsync();
        var value = await new CounterRepository(ctx).NextAssetNumberAsync();
        await tx.CommitAsync();
        return value;
    }
}
