namespace Milepost.Api.Models;

/// <summary>The full result of a trip comparison: the ranked options plus context.</summary>
public record TripSearchResponse
{
    public TripQuery Query { get; init; } = null!;
    public RouteInfo Route { get; init; } = null!;
    public List<TravelOption> Options { get; init; } = new();
    public decimal AveragePrice { get; init; }
    public ScoreWeights Weights { get; init; } = null!;
    public DestinationOverview? Destination { get; init; }
}
