using System.Text.Json;
using Milepost.Api.Models;

namespace Milepost.Api.Providers.Sample;

// ---- DTOs for the bits of JSON that don't map 1:1 onto domain records ----

public sealed class AirportInfo
{
    public string Name { get; set; } = "";
    public string City { get; set; } = "";
    public double Lat { get; set; }
    public double Lon { get; set; }
}

public sealed class FuelData
{
    public double DefaultPricePerGallon { get; set; }
    public Dictionary<string, double> ByRoute { get; set; } = new();
}

public sealed class SegmentDto
{
    public string FromCode { get; set; } = "";
    public string ToCode { get; set; } = "";
    public DateTime Departure { get; set; }
    public DateTime Arrival { get; set; }
    public int DurationMinutes { get; set; }
    public string? Gate { get; set; }
    public string? Terminal { get; set; }
}

public sealed class LayoverDto
{
    public string AirportCode { get; set; } = "";
    public int Minutes { get; set; }
}

public sealed class FlightDto
{
    public string Id { get; set; } = "";
    public string Carrier { get; set; } = "";
    public string CarrierCode { get; set; } = "";
    public string Color { get; set; } = "#16233B";
    public string Aircraft { get; set; } = "";
    public string FlightNumber { get; set; } = "";
    public decimal Price { get; set; }
    public double Rating { get; set; }
    public int RatingCount { get; set; }
    public int DurationMinutes { get; set; }
    public List<SegmentDto> Segments { get; set; } = new();
    public List<LayoverDto> Layovers { get; set; } = new();
    public Amenities? Amenities { get; set; }
    public List<string> Highlights { get; set; } = new();
    public PriceBreakdown? PriceBreakdown { get; set; }
    public string BookingUrl { get; set; } = "";
}

/// <summary>
/// Loads all sample JSON once at startup and holds it in memory. Registered as a singleton;
/// every Sample* provider reads from here. Swapping to real APIs means new providers, not touching this.
/// </summary>
public sealed class SampleDataStore
{
    private static readonly JsonSerializerOptions Json = new(JsonSerializerDefaults.Web);

    public IReadOnlyDictionary<string, AirportInfo> Airports { get; }
    public IReadOnlyDictionary<string, List<FlightDto>> Flights { get; }
    public IReadOnlyList<VehicleSpec> Vehicles { get; }
    public FuelData Fuel { get; }
    public IReadOnlyDictionary<string, DrivingRoute> Routes { get; }
    public IReadOnlyDictionary<string, DestinationOverview> Destinations { get; }

    public SampleDataStore(IHostEnvironment env)
    {
        var dir = Path.Combine(env.ContentRootPath, "Data", "sample");

        Airports = Load<Dictionary<string, AirportInfo>>(dir, "airports.json") ?? new();
        Flights = Load<Dictionary<string, List<FlightDto>>>(dir, "flights.json") ?? new();
        Vehicles = Load<List<VehicleSpec>>(dir, "vehicles.json") ?? new();
        Fuel = Load<FuelData>(dir, "fuel.json") ?? new FuelData { DefaultPricePerGallon = 3.19 };
        Routes = Load<Dictionary<string, DrivingRoute>>(dir, "routes.json") ?? new();
        Destinations = Load<Dictionary<string, DestinationOverview>>(dir, "destinations.json") ?? new();
    }

    /// <summary>Resolve an <see cref="Airport"/> (with its code) from the catalog, or a placeholder.</summary>
    public Airport ResolveAirport(string code)
    {
        if (Airports.TryGetValue(code, out var a))
            return new Airport(code, a.Name, a.City, a.Lat, a.Lon);
        return new Airport(code, code, code, 0, 0);
    }

    private static T? Load<T>(string dir, string file)
    {
        var path = Path.Combine(dir, file);
        if (!File.Exists(path)) return default;
        return JsonSerializer.Deserialize<T>(File.ReadAllText(path), Json);
    }
}
