using System.Security.Claims;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.SignalR;
using Xpark.Api.DTOs;
using Xpark.Api.Hubs;
using Xpark.Api.Infrastructure;

namespace Xpark.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize]
public class BookingsController : ControllerBase
{
    private readonly XparkDataStore _store;
    private readonly IHubContext<ParkingHub> _parkingHub;

    public BookingsController(XparkDataStore store, IHubContext<ParkingHub> parkingHub)
    {
        _store = store;
        _parkingHub = parkingHub;
    }

    private Guid UserId =>
        Guid.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier)
            ?? throw new InvalidOperationException("Missing sub claim"));

    [HttpPost]
    [ProducesResponseType(typeof(BookingCreatedResponse), StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status400BadRequest)]
    public async Task<ActionResult<BookingCreatedResponse>> Create([FromBody] CreateBookingRequest request)
    {
        try
        {
            var booking = _store.CreateBooking(
                UserId,
                request.ParkingLotId,
                request.SpotId.Trim(),
                request.PaymentType);

            await _parkingHub.Clients.All.SendAsync("availabilityChanged", request.ParkingLotId);

            return Ok(new BookingCreatedResponse
            {
                BookingId = booking.PublicId,
                ParkingLotId = booking.ParkingLotId,
                SpotId = booking.SpotId,
                PaymentType = booking.PaymentType,
            });
        }
        catch (InvalidOperationException ex)
        {
            return BadRequest(new { error = ex.Message });
        }
    }

    [HttpGet("active")]
    [ProducesResponseType(typeof(ActiveBookingResponse), StatusCodes.Status200OK)]
    public ActionResult<ActiveBookingResponse> GetActive()
    {
        if (!_store.TryGetActiveBooking(UserId, out var booking) || booking is null)
        {
            return Ok(new ActiveBookingResponse { HasActive = false });
        }

        var lotName = _store.GetLotName(booking.ParkingLotId) ?? "";
        var address = _store.GetLotAddress(booking.ParkingLotId) ?? "";
        var level = _store.GetLotLevel(booking.ParkingLotId) ?? "";

        return Ok(new ActiveBookingResponse
        {
            HasActive = true,
            BookingId = booking.PublicId,
            ParkingLotId = booking.ParkingLotId,
            ParkingLotName = lotName,
            Address = address,
            SpotId = booking.SpotId,
            Level = level,
            PaymentType = booking.PaymentType,
            AmountByn = booking.AmountByn,
            AmountPoints = booking.AmountPoints,
            CreatedAt = booking.CreatedAt,
            ExpiresAt = booking.ExpiresAt,
        });
    }

    [HttpPost("cancel")]
    [ProducesResponseType(StatusCodes.Status204NoContent)]
    public async Task<IActionResult> Cancel()
    {
        _store.CancelActiveBooking(UserId);
        await _parkingHub.Clients.All.SendAsync("availabilityChanged", 0);
        return NoContent();
    }
}
