namespace Milepost.Api.Models;

/// <summary>The traveler's request: where, when, how, and what they care about.</summary>
public record TripQuery
{
    public string Origin { get; init; } = "";        // airport/city code, e.g. "ORD"
    public string Destination { get; init; } = "";   // e.g. "DEN"
    public DateOnly? DepartDate { get; init; }
    public DateOnly? ReturnDate { get; init; }
    public int Travelers { get; init; } = 1;
    public TravelMode Mode { get; init; } = TravelMode.Flight;
    public CabinClass Cabin { get; init; } = CabinClass.Economy;

    /// <summary>Optional custom ranking weights (from the "what matters to you" sliders).</summary>
    public ScoreWeights? Weights { get; init; }

    /// <summary>Selected vehicle when <see cref="Mode"/> is Car.</summary>
    public VehicleSelection? Vehicle { get; init; }
}

/// <summary>
/// Weights for the ranking algorithm. Each factor is normalized 0..1 then combined.
/// Defaults match the mockup (Price 40%, Time 20%, Rating 20%, Savings 10%, Comfort 10%).
/// </summary>
public record ScoreWeights
{
    public double Price { get; init; } = 0.40;
    public double Time { get; init; } = 0.20;
    public double Rating { get; init; } = 0.20;
    public double Savings { get; init; } = 0.10;
    public double Comfort { get; init; } = 0.10;

    public static ScoreWeights Default => new();

    public double Total => Price + Time + Rating + Savings + Comfort;

    /// <summary>Returns a copy with weights rescaled so they sum to 1 (guards against bad input).</summary>
    public ScoreWeights Normalized()
    {
        var t = Total;
        if (t <= 0) return Default;
        return new ScoreWeights
        {
            Price = Price / t,
            Time = Time / t,
            Rating = Rating / t,
            Savings = Savings / t,
            Comfort = Comfort / t
        };
    }
}

/// <summary>The car the traveler drives, used to look up EPA fuel economy.</summary>
public record VehicleSelection(int Year, string Make, string Model);

/// <summary>A latitude/longitude point for maps and route geometry.</summary>
public record GeoPoint(double Lat, double Lon);

/// <summary>Everything the route map needs to draw origin, destination, and the path.</summary>
public record RouteInfo
{
    public TravelMode Mode { get; init; }
    public GeoPoint Origin { get; init; } = new(0, 0);
    public GeoPoint Destination { get; init; } = new(0, 0);
    public string OriginLabel { get; init; } = "";       // "Chicago (ORD)"
    public string DestinationLabel { get; init; } = "";  // "Denver (DEN)"
    public double DistanceMiles { get; init; }
    public string RouteName { get; init; } = "";         // "I-80 W" or "Great-circle"

    /// <summary>Driving polyline (sample points now; real routing geometry later). Null for flights.</summary>
    public List<GeoPoint>? Path { get; init; }
}
