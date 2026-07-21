using Milepost.Api.Models;
using Milepost.Api.Providers;

namespace Milepost.Api.Services;

/// <summary>
/// The top-level use case: takes a <see cref="TripQuery"/>, gathers options from the right
/// providers, ranks them, builds the route map, attaches destination context, and returns
/// a complete <see cref="TripSearchResponse"/>.
/// </summary>
public sealed class TripPlanningService(
    IFlightProvider flights,
    CarService car,
    ScoringService scoring,
    IAirportCatalog airports,
    IDestinationProvider destinations)
{
    public TripSearchResponse Plan(TripQuery query)
    {
        var weights = query.Weights ?? ScoreWeights.Default;
        List<TravelOption> options;
        RouteInfo route;

        if (query.Mode == TravelMode.Car)
        {
            var built = car.Build(query);
            if (built is null)
            {
                options = new List<TravelOption>();
                route = FlightRoute(query);
            }
            else
            {
                options = new List<TravelOption> { built.Value.Option };
                route = CarRoute(built.Value.Route);
            }
        }
        else
        {
            options = flights.GetFlights(query).ToList();
            route = FlightRoute(query);
        }

        var averagePrice = scoring.Rank(options, weights);
        var destination = destinations.GetOverview(query.Destination);

        return new TripSearchResponse
        {
            Query = query,
            Route = route,
            Options = options,
            AveragePrice = averagePrice,
            Weights = weights.Normalized(),
            Destination = destination
        };
    }

    /// <summary>Great-circle route between two airports (no road path — planes fly direct).</summary>
    private RouteInfo FlightRoute(TripQuery query)
    {
        var from = airports.Get(query.Origin);
        var to = airports.Get(query.Destination);

        var origin = from is null ? new GeoPoint(0, 0) : new GeoPoint(from.Lat, from.Lon);
        var dest = to is null ? new GeoPoint(0, 0) : new GeoPoint(to.Lat, to.Lon);
        double miles = MilesBetween(origin, dest);

        return new RouteInfo
        {
            Mode = TravelMode.Flight,
            Origin = origin,
            Destination = dest,
            OriginLabel = Label(from, query.Origin),
            DestinationLabel = Label(to, query.Destination),
            DistanceMiles = Math.Round(miles, 0),
            RouteName = "Great-circle",
            Path = null
        };
    }

    /// <summary>Driving route with the sample road geometry.</summary>
    private static RouteInfo CarRoute(DrivingRoute r) => new()
    {
        Mode = TravelMode.Car,
        Origin = r.Origin,
        Destination = r.Destination,
        OriginLabel = r.OriginLabel,
        DestinationLabel = r.DestinationLabel,
        DistanceMiles = Math.Round(r.DistanceMiles, 0),
        RouteName = r.RouteName,
        Path = r.Path
    };

    private static string Label(Airport? a, string fallbackCode) =>
        a is null ? fallbackCode : $"{a.City} ({a.Code})";

    private static double MilesBetween(GeoPoint a, GeoPoint b)
    {
        const double radiusMiles = 3958.8;
        double dLat = ToRad(b.Lat - a.Lat);
        double dLon = ToRad(b.Lon - a.Lon);
        double h = Math.Sin(dLat / 2) * Math.Sin(dLat / 2)
                 + Math.Cos(ToRad(a.Lat)) * Math.Cos(ToRad(b.Lat))
                 * Math.Sin(dLon / 2) * Math.Sin(dLon / 2);
        return radiusMiles * 2 * Math.Asin(Math.Min(1, Math.Sqrt(h)));
    }

    private static double ToRad(double deg) => deg * Math.PI / 180.0;
}
