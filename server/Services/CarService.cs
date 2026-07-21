using Milepost.Api.Models;
using Milepost.Api.Providers;

namespace Milepost.Api.Services;

/// <summary>
/// Turns a driving route + the traveler's car into a fuel-cost estimate and a comparable
/// <see cref="TravelOption"/>. Gas cars use gallons × price/gal; EVs use kWh × price/kWh.
/// </summary>
public sealed class CarService(
    IFuelEconomyProvider economy,
    IDrivingRouteProvider routes,
    IFuelPriceProvider fuel)
{
    private const double KwhPerGallonEquivalent = 33.7;   // EPA MPGe basis
    private const double CostPerKwh = 0.16;               // sample US average
    private const double EvRangeMiles = 240;              // sample charge range
    private const decimal LodgingPerNight = 89m;          // sample overnight cost
    private const int OvernightThresholdMinutes = 480;    // >8h of driving → suggest a stop

    private static readonly VehicleSpec DefaultVehicle = new()
    {
        Year = 2019, Make = "Honda", Model = "Civic", Trim = "1.5L Turbo",
        CombinedMpg = 36, CityMpg = 32, HighwayMpg = 42, TankGallons = 12.4
    };

    /// <summary>Builds the driving option, or null if we have no route for this pair.</summary>
    public (TravelOption Option, DrivingRoute Route)? Build(TripQuery query)
    {
        var route = routes.GetRoute(query.Origin, query.Destination);
        if (route is null) return null;

        var vehicle = (query.Vehicle is null ? null : economy.Lookup(query.Vehicle)) ?? DefaultVehicle;
        var routeKey = $"{query.Origin.Trim().ToUpperInvariant()}-{query.Destination.Trim().ToUpperInvariant()}";
        bool roundTrip = query.ReturnDate is not null;
        bool isEv = vehicle.TankGallons <= 0;

        double distance = route.DistanceMiles;
        decimal fuelOneWay;
        double quantity;
        double unitPrice;
        string unit;
        int fillUps;

        if (isEv)
        {
            double milesPerKwh = (vehicle.CombinedMpg > 0 ? vehicle.CombinedMpg : 100) / KwhPerGallonEquivalent;
            quantity = distance / Math.Max(0.1, milesPerKwh);
            unitPrice = CostPerKwh;
            unit = "kWh";
            fuelOneWay = Math.Round((decimal)(quantity * unitPrice), 2);
            fillUps = Math.Max(0, (int)Math.Floor(distance / EvRangeMiles));
        }
        else
        {
            double mpg = vehicle.CombinedMpg > 0 ? vehicle.CombinedMpg : 25;
            quantity = distance / mpg;
            unitPrice = fuel.GetPricePerGallon(routeKey);
            unit = "gal";
            fuelOneWay = Math.Round((decimal)(quantity * unitPrice), 2);
            double rangeMiles = vehicle.TankGallons * mpg;
            fillUps = rangeMiles > 0 ? Math.Max(0, (int)Math.Floor(distance / rangeMiles)) : 0;
        }

        decimal fuelRoundTrip = roundTrip ? fuelOneWay * 2 : fuelOneWay;

        var stops = route.DriveMinutes >= OvernightThresholdMinutes
            ? route.OvernightStops
            : new List<OvernightStop>();

        var estimate = new CarEstimate
        {
            Vehicle = vehicle,
            DistanceMiles = Math.Round(distance, 0),
            DriveMinutes = route.DriveMinutes,
            GallonsUsed = Math.Round(quantity, 1),
            GasPricePerGallon = Math.Round(unitPrice, 2),
            EnergyUnit = unit,
            IsElectric = isEv,
            FuelCostOneWay = fuelOneWay,
            FuelCostRoundTrip = fuelRoundTrip,
            FillUps = fillUps,
            RouteName = route.RouteName,
            SuggestedStops = stops
        };

        decimal lodging = stops.Count * LodgingPerNight;
        var breakdown = new PriceBreakdown
        {
            Lines = new List<PriceLine>
            {
                new($"Fuel ({estimate.GallonsUsed:0.#} {unit}{(roundTrip ? ", each way" : "")})", fuelRoundTrip),
                new($"Suggested {stops.Count} night lodging", lodging, Included: stops.Count == 0),
                new("Tolls", 0m, Included: true)
            },
            Total = fuelRoundTrip + lodging
        };

        var highlights = new List<string> { "Door to door", "No baggage fees" };
        if (stops.Count > 0) highlights.Add($"{stops.Count + 1}-day drive");

        var option = new TravelOption
        {
            Id = "drive",
            Mode = TravelMode.Car,
            Provider = "Your car",
            ProviderCode = $"{vehicle.Make}",
            ProviderColor = "#16233B",
            Price = fuelRoundTrip,
            DurationMinutes = route.DriveMinutes,
            Rating = 0,
            RatingCount = 0,
            Stops = stops.Count,
            Car = estimate,
            PriceBreakdown = breakdown,
            BookingUrl = BuildDirectionsUrl(route),
            Highlights = highlights
        };

        return (option, route);
    }

    private static string BuildDirectionsUrl(DrivingRoute r) =>
        "https://www.google.com/maps/dir/?api=1" +
        $"&origin={Uri.EscapeDataString(r.OriginLabel)}" +
        $"&destination={Uri.EscapeDataString(r.DestinationLabel)}&travelmode=driving";
}
