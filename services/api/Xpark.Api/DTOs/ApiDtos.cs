using System.ComponentModel.DataAnnotations;

namespace Xpark.Api.DTOs;

public sealed class RegisterRequest
{
    [Required, EmailAddress]
    public string Email { get; init; } = "";

    [Required, MinLength(2)]
    public string Name { get; init; } = "";

    [Required, MinLength(6)]
    public string Password { get; init; } = "";
}

public sealed class LoginRequest
{
    [Required, EmailAddress]
    public string Email { get; init; } = "";

    [Required]
    public string Password { get; init; } = "";
}

public sealed class AuthResponse
{
    public string AccessToken { get; init; } = "";
    public int ExpiresInSeconds { get; init; }
}

public sealed class MeResponse
{
    public Guid Id { get; init; }
    public string Email { get; init; } = "";
    public string Name { get; init; } = "";
    public int PointsBalance { get; init; }
    public int BookingsCount { get; init; }
    public int SavedByn { get; init; }
}

public sealed class ParkingLotResponse
{
    public int Id { get; init; }
    public string Name { get; init; } = "";
    public string Address { get; init; } = "";
    public string Distance { get; init; } = "";
    public int Price { get; init; }
    public int FreeSpots { get; init; }
    public int TotalSpots { get; init; }
    public double Rating { get; init; }
    public string Type { get; init; } = "";
    public double Lat { get; init; }
    public double Lng { get; init; }
    public string Level { get; init; } = "";
}

public sealed class ParkingSpotResponse
{
    public string Id { get; init; } = "";
    public string Row { get; init; } = "";
    public int Number { get; init; }
    public string Status { get; init; } = "";
    public bool IsHandicap { get; init; }
}

public sealed class CreateBookingRequest
{
    [Range(1, int.MaxValue)]
    public int ParkingLotId { get; init; }

    [Required]
    public string SpotId { get; init; } = "";

    [RegularExpression("^(money|points)$")]
    public string PaymentType { get; init; } = "money";
}

public sealed class BookingCreatedResponse
{
    public string BookingId { get; init; } = "";
    public int ParkingLotId { get; init; }
    public string SpotId { get; init; } = "";
    public string PaymentType { get; init; } = "";
}

public sealed class ActiveBookingResponse
{
    public bool HasActive { get; init; }
    public string? BookingId { get; init; }
    public int? ParkingLotId { get; init; }
    public string? ParkingLotName { get; init; }
    public string? Address { get; init; }
    public string? SpotId { get; init; }
    public string? Level { get; init; }
    public string? PaymentType { get; init; }
    public int? AmountByn { get; init; }
    public int? AmountPoints { get; init; }
    public DateTimeOffset? CreatedAt { get; init; }
    public DateTimeOffset? ExpiresAt { get; init; }
}
