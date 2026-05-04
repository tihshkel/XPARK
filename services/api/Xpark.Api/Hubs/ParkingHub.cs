using Microsoft.AspNetCore.SignalR;

namespace Xpark.Api.Hubs;

public sealed class ParkingHub : Hub
{
    public Task JoinLotGroup(int lotId) =>
        Groups.AddToGroupAsync(Context.ConnectionId, LotGroupName(lotId));

    public Task LeaveLotGroup(int lotId) =>
        Groups.RemoveFromGroupAsync(Context.ConnectionId, LotGroupName(lotId));

    public static string LotGroupName(int lotId) => $"lot-{lotId}";
}
