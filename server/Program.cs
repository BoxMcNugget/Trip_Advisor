using System.Text.Json.Serialization;
using Milepost.Api.Providers;
using Milepost.Api.Providers.Sample;
using Milepost.Api.Services;

var builder = WebApplication.CreateBuilder(args);

// ---- JSON: serialize enums as strings (e.g. "Flight", "Economy") ----
builder.Services.AddControllers().AddJsonOptions(o =>
    o.JsonSerializerOptions.Converters.Add(new JsonStringEnumConverter()));

// ---- Sample-data providers (swap these registrations for real APIs in Phase 4) ----
builder.Services.AddSingleton<SampleDataStore>();
builder.Services.AddSingleton<IAirportCatalog, SampleAirportCatalog>();
builder.Services.AddSingleton<IFlightProvider, SampleFlightProvider>();
builder.Services.AddSingleton<IFuelEconomyProvider, SampleFuelEconomyProvider>();
builder.Services.AddSingleton<IDrivingRouteProvider, SampleDrivingRouteProvider>();
builder.Services.AddSingleton<IFuelPriceProvider, SampleFuelPriceProvider>();
builder.Services.AddSingleton<IDestinationProvider, SampleDestinationProvider>();

// ---- Core engine ----
builder.Services.AddSingleton<ScoringService>();
builder.Services.AddSingleton<CarService>();
builder.Services.AddSingleton<TripPlanningService>();

// ---- CORS for the Vite dev server ----
const string DevCors = "client-dev";
builder.Services.AddCors(o => o.AddPolicy(DevCors, p => p
    .WithOrigins("http://localhost:5173", "http://localhost:5174")
    .AllowAnyHeader()
    .AllowAnyMethod()));

var app = builder.Build();

app.UseCors(DevCors);
app.MapControllers();

app.Run();
