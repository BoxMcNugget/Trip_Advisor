using Milepost.Api.Models;

namespace Milepost.Api.Providers.Sample;

/// <summary>Route key helper — "ORD-DEN" from origin/destination codes.</summary>
internal static class RouteKey
{
    public static string For(string origin, string destination) =>
        $"{origin.Trim().ToUpperInvariant()}-{destination.Trim().ToUpperInvariant()}";
}

public sealed class SampleAirportCatalog(SampleDataStore store) : IAirportCatalog
{
    public Airport? Get(string code) =>
        store.Airports.ContainsKey(code) ? store.ResolveAirport(code) : null;
}

public sealed class SampleFlightProvider(SampleDataStore store) : IFlightProvider
{
    public IReadOnlyList<TravelOption> GetFlights(TripQuery query)
    {
        var key = RouteKey.For(query.Origin, query.Destination);

        // Fall back to the flagship sample route so any query returns something to compare.
        if (!store.Flights.TryGetValue(key, out var flights))
            store.Flights.TryGetValue("ORD-DEN", out flights);

        if (flights is null) return Array.Empty<TravelOption>();

        var travelers = Math.Max(1, query.Travelers);
        return flights.Select(f => Map(f, travelers)).ToList();
    }

    private TravelOption Map(FlightDto f, int travelers)
    {
        var segments = f.Segments.Select(s => new FlightSegment
        {
            Carrier = f.Carrier,
            CarrierCode = f.CarrierCode,
            FlightNumber = f.FlightNumber,
            Aircraft = f.Aircraft,
            From = store.ResolveAirport(s.FromCode),
            To = store.ResolveAirport(s.ToCode),
            Departure = s.Departure,
            Arrival = s.Arrival,
            DurationMinutes = s.DurationMinutes
        }).ToList();

        var layovers = f.Layovers
            .Select(l => new Layover(store.ResolveAirport(l.AirportCode), l.Minutes))
            .ToList();

        var itinerary = new FlightItinerary
        {
            Segments = segments,
            Layovers = layovers,
            TotalDurationMinutes = f.DurationMinutes
        };

        return new TravelOption
        {
            Id = f.Id,
            Mode = TravelMode.Flight,
            Provider = f.Carrier,
            ProviderCode = f.CarrierCode,
            ProviderColor = f.Color,
            Price = f.Price * travelers,
            DurationMinutes = f.DurationMinutes,
            Rating = f.Rating,
            RatingCount = f.RatingCount,
            Stops = itinerary.Stops,
            Flight = itinerary,
            Amenities = f.Amenities,
            PriceBreakdown = f.PriceBreakdown,
            BookingUrl = f.BookingUrl,
            Highlights = f.Highlights
        };
    }
}

public sealed class SampleFuelEconomyProvider(SampleDataStore store) : IFuelEconomyProvider
{
    public VehicleSpec? Lookup(VehicleSelection s) =>
        store.Vehicles.FirstOrDefault(v =>
            v.Year == s.Year &&
            string.Equals(v.Make, s.Make, StringComparison.OrdinalIgnoreCase) &&
            string.Equals(v.Model, s.Model, StringComparison.OrdinalIgnoreCase));

    public IReadOnlyList<VehicleSpec> All() => store.Vehicles;
}

public sealed class SampleDrivingRouteProvider(SampleDataStore store) : IDrivingRouteProvider
{
    public DrivingRoute? GetRoute(string origin, string destination)
    {
        var key = RouteKey.For(origin, destination);
        if (store.Routes.TryGetValue(key, out var r)) return r;
        store.Routes.TryGetValue("ORD-DEN", out r); // sample fallback
        return r;
    }
}

public sealed class SampleFuelPriceProvider(SampleDataStore store) : IFuelPriceProvider
{
    public double GetPricePerGallon(string routeKey) =>
        store.Fuel.ByRoute.TryGetValue(routeKey, out var p) ? p : store.Fuel.DefaultPricePerGallon;
}

public sealed class SampleDestinationProvider(SampleDataStore store) : IDestinationProvider
{
    public DestinationOverview? GetOverview(string destinationCode) =>
        store.Destinations.TryGetValue(destinationCode.Trim().ToUpperInvariant(), out var d) ? d : null;
}
