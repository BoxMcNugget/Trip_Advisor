namespace Milepost.Api.Models;

/// <summary>An airport with coordinates (for the route map).</summary>
public record Airport(string Code, string Name, string City, double Lat, double Lon);

/// <summary>A single flight leg.</summary>
public record FlightSegment
{
    public string Carrier { get; init; } = "";       // "United Airlines"
    public string CarrierCode { get; init; } = "";   // "UA"
    public string FlightNumber { get; init; } = "";  // "UA 1523"
    public string Aircraft { get; init; } = "";      // "Boeing 737"
    public Airport From { get; init; } = null!;
    public Airport To { get; init; } = null!;
    public DateTime Departure { get; init; }
    public DateTime Arrival { get; init; }
    public int DurationMinutes { get; init; }
}

/// <summary>A connection wait between two segments.</summary>
public record Layover(Airport Airport, int Minutes);

/// <summary>The outbound itinerary: one or more segments plus any layovers.</summary>
public record FlightItinerary
{
    public List<FlightSegment> Segments { get; init; } = new();
    public List<Layover> Layovers { get; init; } = new();
    public int Stops => Math.Max(0, Segments.Count - 1);
    public int TotalDurationMinutes { get; init; }
    public bool Overnight { get; init; }
}

/// <summary>What's included on board — drives the amenity icons on the detail page.</summary>
public record Amenities
{
    public string Wifi { get; init; } = "None";           // "Free", "$8 · paid", "None"
    public string Entertainment { get; init; } = "None";  // "Seatback screen"
    public string Meal { get; init; } = "None";           // "Snack only", "Full meal"
    public string Power { get; init; } = "None";          // "USB-A + USB-C"
    public int FreeBags { get; init; }
}
