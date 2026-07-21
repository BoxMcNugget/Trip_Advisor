namespace Milepost.Api.Models;

/// <summary>EPA fuel-economy data for a specific vehicle (from the fueleconomy.gov dataset later).</summary>
public record VehicleSpec
{
    public int Year { get; init; }
    public string Make { get; init; } = "";
    public string Model { get; init; } = "";
    public string Trim { get; init; } = "";
    public double CombinedMpg { get; init; }
    public double CityMpg { get; init; }
    public double HighwayMpg { get; init; }
    public double TankGallons { get; init; }
}

/// <summary>A suggested overnight rest point on a long drive.</summary>
public record OvernightStop(string City, string State, double MilesFromStart, int LegMinutes);

/// <summary>The full driving cost estimate for a trip.</summary>
public record CarEstimate
{
    public VehicleSpec Vehicle { get; init; } = null!;
    public double DistanceMiles { get; init; }
    public int DriveMinutes { get; init; }
    public double GallonsUsed { get; init; }          // gallons for gas cars; kWh for EVs
    public double GasPricePerGallon { get; init; }    // $/gal for gas; $/kWh for EVs
    public string EnergyUnit { get; init; } = "gal";  // "gal" or "kWh" — lets the UI label correctly
    public bool IsElectric { get; init; }
    public decimal FuelCostOneWay { get; init; }
    public decimal FuelCostRoundTrip { get; init; }
    public int FillUps { get; init; }                 // fuel/charge stops
    public string RouteName { get; init; } = "";
    public List<OvernightStop> SuggestedStops { get; init; } = new();
}
