namespace Milepost.Api.Models;

/// <summary>One line in a price breakdown (base fare, taxes, fuel, lodging…).</summary>
public record PriceLine(string Label, decimal Amount, bool Included = false);

/// <summary>The itemized cost shown on the review step.</summary>
public record PriceBreakdown
{
    public List<PriceLine> Lines { get; init; } = new();
    public decimal Total { get; init; }
}

/// <summary>
/// A unified comparison option — a flight OR a drive — carrying everything the
/// result card and detail page need, plus the fields the ScoringService fills in.
/// </summary>
public record TravelOption
{
    public string Id { get; init; } = "";
    public TravelMode Mode { get; init; }

    // Who provides it: airline name/code + brand color, or "Your car".
    public string Provider { get; init; } = "";
    public string ProviderCode { get; init; } = "";
    public string ProviderColor { get; init; } = "#16233B";

    public decimal Price { get; init; }            // total for the trip (round trip)
    public string Currency { get; init; } = "USD";
    public int DurationMinutes { get; init; }      // total travel time A→B
    public double Rating { get; init; }            // 0..5 provider/airline rating
    public int RatingCount { get; init; }
    public int Stops { get; init; }

    // Mode-specific detail (exactly one is populated).
    public FlightItinerary? Flight { get; init; }
    public CarEstimate? Car { get; init; }

    public Amenities? Amenities { get; init; }
    public PriceBreakdown? PriceBreakdown { get; init; }
    public string BookingUrl { get; init; } = "";

    /// <summary>Short contextual highlights, e.g. "Nonstop", "Free wifi + snack", "2 free bags".</summary>
    public List<string> Highlights { get; init; } = new();

    // ---- Populated by ScoringService (0 until ranked) ----
    public double Score { get; set; }
    public decimal SavingsVsAverage { get; set; }
    public List<string> Badges { get; set; } = new();
}
