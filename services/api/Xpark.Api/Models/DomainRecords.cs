namespace Xpark.Api.Models;

public sealed class UserRecord
{
    public Guid Id { get; init; }
    public string Email { get; init; } = "";
    public string Name { get; init; } = "";
    public string PasswordHash { get; init; } = "";
    public int PointsBalance { get; set; }
    public int BookingsCountCompleted { get; set; }
    public int SavedByn { get; set; }
}

public sealed class ParkingLotRecord
{
    public int Id { get; init; }
    public string Name { get; init; } = "";
    public string Address { get; init; } = "";
    public string Distance { get; init; } = "";
    public int PricePerHour { get; init; }
    public int TotalSpots { get; init; }
    public int FreeSpots { get; init; }
    public double Rating { get; init; }
    public string Type { get; init; } = "";
    public double Lat { get; init; }
    public double Lng { get; init; }
    public string Level { get; init; } = "B1";
}

public sealed class SpotRecord
{
    public string Id { get; init; } = "";
    public string Row { get; init; } = "";
    public int Number { get; init; }
    public string Status { get; set; } = "free";
    public bool IsHandicap { get; init; }
}

public sealed class BookingRecord
{
    public Guid Id { get; init; }
    public string PublicId { get; init; } = "";
    public Guid UserId { get; init; }
    public int ParkingLotId { get; init; }
    public string SpotId { get; init; } = "";
    public string PaymentType { get; init; } = "";
    public DateTimeOffset CreatedAt { get; init; }
    public DateTimeOffset ExpiresAt { get; init; }
    public int AmountByn { get; init; }
    public int AmountPoints { get; init; }
}
