using Microsoft.AspNetCore.Mvc;
using Milepost.Api.Models;
using Milepost.Api.Providers;
using Milepost.Api.Services;

namespace Milepost.Api.Controllers;

[ApiController]
[Route("api/trips")]
public sealed class TripController(TripPlanningService planner, IFuelEconomyProvider vehicles) : ControllerBase
{
    /// <summary>Compare and rank all ways to get from origin to destination.</summary>
    [HttpPost("search")]
    public ActionResult<TripSearchResponse> Search([FromBody] TripQuery query)
    {
        if (string.IsNullOrWhiteSpace(query.Origin) || string.IsNullOrWhiteSpace(query.Destination))
            return BadRequest("Origin and destination are required.");

        return Ok(planner.Plan(query));
    }

    /// <summary>The vehicles available in the car-mode picker (sample EPA dataset for now).</summary>
    [HttpGet("vehicles")]
    public ActionResult<IReadOnlyList<VehicleSpec>> Vehicles() => Ok(vehicles.All());
}
