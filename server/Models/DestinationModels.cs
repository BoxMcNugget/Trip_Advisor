namespace Milepost.Api.Models;

/// <summary>A lodging option at the destination (sample now; Booking/Expedia feeds later).</summary>
public record LodgingOption(string Name, string Area, double Rating, int Reviews, decimal PricePerNight, string Note);

/// <summary>A single cost-of-living line item.</summary>
public record FoodItem(string Label, decimal Amount);

/// <summary>Food & daily-spend estimate at the destination.</summary>
public record FoodEstimate
{
    public List<FoodItem> Items { get; init; } = new();
    public decimal PerDay { get; init; }
}

/// <summary>A travel safety/advisory notice (US State Dept style levels 1–4).</summary>
public record SafetyAdvisory
{
    public int Level { get; init; }               // 1 = normal precautions … 4 = do not travel
    public string Title { get; init; } = "";
    public string Summary { get; init; } = "";
    public string Source { get; init; } = "";
    public string UpdatedText { get; init; } = "";
}

/// <summary>The "know before you go" bundle for a destination.</summary>
public record DestinationOverview
{
    public string City { get; init; } = "";
    public string Region { get; init; } = "";
    public decimal AvgHotelPerNight { get; init; }
    public decimal FoodPerDay { get; init; }
    public string WeatherNote { get; init; } = "";
    public SafetyAdvisory Advisory { get; init; } = null!;
    public List<LodgingOption> Lodging { get; init; } = new();
    public FoodEstimate Food { get; init; } = null!;
}
