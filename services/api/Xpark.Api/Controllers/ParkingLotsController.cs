using Microsoft.AspNetCore.Mvc;
using Xpark.Api.DTOs;
using Xpark.Api.Infrastructure;

namespace Xpark.Api.Controllers;

[ApiController]
[Route("api/parking-lots")]
public class ParkingLotsController : ControllerBase
{
    private readonly XparkDataStore _store;

    public ParkingLotsController(XparkDataStore store)
    {
        _store = store;
    }

    [HttpGet("{id:int}")]
    [ProducesResponseType(typeof(ParkingLotResponse), StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    public ActionResult<ParkingLotResponse> GetById(int id)
    {
        var lot = _store.GetLot(id);
        if (lot is null)
            return NotFound();

        return Ok(new ParkingLotResponse
        {
            Id = lot.Id,
            Name = lot.Name,
            Address = lot.Address,
            Distance = lot.Distance,
            Price = lot.PricePerHour,
            FreeSpots = lot.FreeSpots,
            TotalSpots = lot.TotalSpots,
            Rating = lot.Rating,
            Type = lot.Type,
            Lat = lot.Lat,
            Lng = lot.Lng,
            Level = lot.Level,
        });
    }

    [HttpGet]
    [ProducesResponseType(typeof(IReadOnlyList<ParkingLotResponse>), StatusCodes.Status200OK)]
    public ActionResult<IReadOnlyList<ParkingLotResponse>> GetAll()
    {
        var list = _store.GetLots()
            .Select(l => new ParkingLotResponse
            {
                Id = l.Id,
                Name = l.Name,
                Address = l.Address,
                Distance = l.Distance,
                Price = l.PricePerHour,
                FreeSpots = l.FreeSpots,
                TotalSpots = l.TotalSpots,
                Rating = l.Rating,
                Type = l.Type,
                Lat = l.Lat,
                Lng = l.Lng,
                Level = l.Level,
            })
            .ToList();
        return Ok(list);
    }

    [HttpGet("{id:int}/spots")]
    [ProducesResponseType(typeof(IReadOnlyList<ParkingSpotResponse>), StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    public ActionResult<IReadOnlyList<ParkingSpotResponse>> GetSpots(int id)
    {
        if (_store.GetLot(id) is null)
            return NotFound();

        var spots = _store.GetSpots(id)
            .Select(s => new ParkingSpotResponse
            {
                Id = s.Id,
                Row = s.Row,
                Number = s.Number,
                Status = s.Status,
                IsHandicap = s.IsHandicap,
            })
            .ToList();
        return Ok(spots);
    }
}
