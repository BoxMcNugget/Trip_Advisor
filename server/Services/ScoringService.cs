using Milepost.Api.Models;

namespace Milepost.Api.Services;

/// <summary>
/// Ranks travel options by "best value" using weighted, normalized factors
/// (price, travel time, rating, savings vs. average, comfort), assigns badges,
/// and sorts the list best-first. Provider-agnostic: works identically on sample or live data.
/// </summary>
public sealed class ScoringService
{
    /// <summary>
    /// Scores and sorts <paramref name="options"/> in place (best-first) and returns the average price.
    /// </summary>
    public decimal Rank(List<TravelOption> options, ScoreWeights? weights)
    {
        if (options.Count == 0) return 0m;

        var w = (weights ?? ScoreWeights.Default).Normalized();

        var prices = options.Select(o => (double)o.Price).ToList();
        var durations = options.Select(o => (double)o.DurationMinutes).ToList();
        double minP = prices.Min(), maxP = prices.Max();
        double minD = durations.Min(), maxD = durations.Max();
        double avgP = prices.Average();

        foreach (var o in options)
        {
            double priceF = Normalize((double)o.Price, minP, maxP, lowerIsBetter: true);
            double timeF = Normalize(o.DurationMinutes, minD, maxD, lowerIsBetter: true);
            double ratingF = Math.Clamp(o.Rating / 5.0, 0, 1);
            double savingsF = avgP <= 0 ? 0 : Math.Clamp((avgP - (double)o.Price) / avgP, 0, 1);
            double comfortF = Comfort(o);

            double score = (w.Price * priceF)
                         + (w.Time * timeF)
                         + (w.Rating * ratingF)
                         + (w.Savings * savingsF)
                         + (w.Comfort * comfortF);

            o.Score = Math.Round(score * 100, 0);
            o.SavingsVsAverage = Math.Round((decimal)avgP - o.Price, 0);
            o.Badges = new List<string>();
        }

        AssignBadges(options);
        options.Sort((a, b) => b.Score.CompareTo(a.Score));
        return Math.Round((decimal)avgP, 0);
    }

    /// <summary>Min-max normalize to 0..1. If all values are equal, everyone scores full marks.</summary>
    private static double Normalize(double value, double min, double max, bool lowerIsBetter)
    {
        if (max <= min) return 1.0;
        double n = (value - min) / (max - min);
        return lowerIsBetter ? 1.0 - n : n;
    }

    /// <summary>Comfort/convenience from stops and onboard amenities (0..1).</summary>
    private static double Comfort(TravelOption o)
    {
        double c = 1.0 - (0.2 * o.Stops);
        var a = o.Amenities;
        if (a is not null)
        {
            if (!IsNone(a.Wifi)) c += 0.05;
            if (!IsNone(a.Meal)) c += 0.05;
            if (!IsNone(a.Entertainment)) c += 0.05;
            if (!IsNone(a.Power)) c += 0.03;
            if (a.FreeBags > 0) c += 0.04;
        }
        else
        {
            c = 0.6; // car / unknown: neutral
        }
        return Math.Clamp(c, 0, 1);
    }

    private static bool IsNone(string? s) =>
        string.IsNullOrWhiteSpace(s) || s.Equals("None", StringComparison.OrdinalIgnoreCase);

    private static void AssignBadges(List<TravelOption> options)
    {
        var best = options.MaxBy(o => o.Score);
        var cheapest = options.MinBy(o => o.Price);
        var fastest = options.MinBy(o => o.DurationMinutes);

        Add(best, "Best value");
        Add(cheapest, "Cheapest");
        Add(fastest, "Fastest");
    }

    private static void Add(TravelOption? o, string badge)
    {
        if (o is not null && !o.Badges.Contains(badge)) o.Badges.Add(badge);
    }
}
