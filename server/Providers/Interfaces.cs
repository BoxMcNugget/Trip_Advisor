using Milepost.Api.Models;

namespace Milepost.Api.Providers;

/// <summary>Driving route data returned by a route provider (sample now, OpenRouteService later).</summary>
public record DrivingRoute(
    string RouteName,
    double DistanceMiles,
    int DriveMinutes,
    string OriginLabel,
    string DestinationLabel,
    GeoPoint Origin,
    GeoPoint Destination,
    List<GeoPoint> Path,
    List<OvernightStop> OvernightStops);

/// <summary>Looks up airport metadata (name + coordinates) by IATA code.</summary>
public interface IAirportCatalog
{
    Airport? Get(string code);
}

/// <summary>Supplies flight options for a route. Sample impl reads JSON; Amadeus impl arrives later.</summary>
public interface IFlightProvider
{
    IReadOnlyList<TravelOption> GetFlights(TripQuery query);
}

/// <summary>EPA-style fuel economy lookup. Sample impl reads JSON; fueleconomy.gov impl later.</summary>
public interface IFuelEconomyProvider
{
    VehicleSpec? Lookup(VehicleSelection selection);
    IReadOnlyList<VehicleSpec> All();
}

/// <summary>Driving route + distance + geometry. Sample impl reads JSON; routing API later.</summary>
public interface IDrivingRouteProvider
{
    DrivingRoute? GetRoute(string origin, string destination);
}

/// <summary>Average gas price for a route. Sample impl reads JSON; EIA impl later.</summary>
public interface IFuelPriceProvider
{
    double GetPricePerGallon(string routeKey);
}

/// <summary>"Know before you go" overview for a destination (lodging, food, safety).</summary>
public interface IDestinationProvider
{
    DestinationOverview? GetOverview(string destinationCode);
}
