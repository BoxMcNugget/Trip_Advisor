namespace Milepost.Api.Models;

/// <summary>How the traveler gets from A to B. Boat/train arrive in later phases.</summary>
public enum TravelMode
{
    Flight,
    Car
}

/// <summary>Cabin class for flight options.</summary>
public enum CabinClass
{
    Economy,
    PremiumEconomy,
    Business,
    First
}
