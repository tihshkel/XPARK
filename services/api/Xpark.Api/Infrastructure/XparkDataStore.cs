using Microsoft.AspNetCore.Identity;
using Xpark.Api.Models;

namespace Xpark.Api.Infrastructure;

public sealed class XparkDataStore
{
    private readonly object _sync = new();
    private readonly PasswordHasher<string> _passwordHasher = new();
    private readonly Dictionary<string, UserRecord> _usersByEmail = new(StringComparer.OrdinalIgnoreCase);
    private readonly Dictionary<Guid, UserRecord> _usersById = new();
    private readonly List<ParkingLotRecord> _lots;
    private readonly Dictionary<int, List<SpotRecord>> _spotsByLot = new();
    private readonly Dictionary<Guid, BookingRecord> _activeBookingByUser = new();

    public XparkDataStore()
    {
        _lots =
        [
            new ParkingLotRecord
            {
                Id = 1, Name = "Центральная", Address = "ул. Пушкина, д. 10", Distance = "350 м",
                PricePerHour = 150, TotalSpots = 40, Rating = 4.8, Type = "indoor",
                Lat = 55.756, Lng = 37.617, Level = "B1"
            },
            new ParkingLotRecord
            {
                Id = 2, Name = "ТЦ Мега", Address = "пр. Ленина, д. 45", Distance = "1.2 км",
                PricePerHour = 100, TotalSpots = 200, Rating = 4.5, Type = "indoor",
                Lat = 55.751, Lng = 37.620, Level = "P1"
            },
            new ParkingLotRecord
            {
                Id = 3, Name = "Парк Горького", Address = "Крымский вал, д. 9", Distance = "2.1 км",
                PricePerHour = 80, TotalSpots = 30, Rating = 4.3, Type = "outdoor",
                Lat = 55.730, Lng = 37.601, Level = "—"
            },
            new ParkingLotRecord
            {
                Id = 4, Name = "Аэропорт Шереметьево", Address = "Химки, Шереметьево", Distance = "28 км",
                PricePerHour = 250, TotalSpots = 500, Rating = 4.6, Type = "indoor",
                Lat = 55.972, Lng = 37.414, Level = "P2"
            },
            new ParkingLotRecord
            {
                Id = 5, Name = "Технопарк EV", Address = "Новый бульвар, д. 3", Distance = "5.5 км",
                PricePerHour = 200, TotalSpots = 15, Rating = 4.9, Type = "ev",
                Lat = 55.740, Lng = 37.633, Level = "B2"
            },
            new ParkingLotRecord
            {
                Id = 6, Name = "Стадион «Спартак»", Address = "Волоколамское ш., д. 69", Distance = "12 км",
                PricePerHour = 120, TotalSpots = 80, Rating = 4.2, Type = "outdoor",
                Lat = 55.818, Lng = 37.440, Level = "—"
            },
        ];

        foreach (var lot in _lots)
        {
            _spotsByLot[lot.Id] = CreateTemplateSpots();
        }
    }

    private static List<SpotRecord> CreateTemplateSpots() =>
    [
        new SpotRecord { Id = "A1", Row = "A", Number = 1, Status = "occupied" },
        new SpotRecord { Id = "A2", Row = "A", Number = 2, Status = "free" },
        new SpotRecord { Id = "A3", Row = "A", Number = 3, Status = "free" },
        new SpotRecord { Id = "A4", Row = "A", Number = 4, Status = "occupied" },
        new SpotRecord { Id = "A5", Row = "A", Number = 5, Status = "free" },
        new SpotRecord { Id = "A6", Row = "A", Number = 6, Status = "reserved" },
        new SpotRecord { Id = "A7", Row = "A", Number = 7, Status = "free" },
        new SpotRecord { Id = "A8", Row = "A", Number = 8, Status = "free" },
        new SpotRecord { Id = "B1", Row = "B", Number = 1, Status = "free" },
        new SpotRecord { Id = "B2", Row = "B", Number = 2, Status = "occupied" },
        new SpotRecord { Id = "B3", Row = "B", Number = 3, Status = "free" },
        new SpotRecord { Id = "B4", Row = "B", Number = 4, Status = "free" },
        new SpotRecord { Id = "B5", Row = "B", Number = 5, Status = "occupied" },
        new SpotRecord { Id = "B6", Row = "B", Number = 6, Status = "free" },
        new SpotRecord { Id = "B7", Row = "B", Number = 7, Status = "occupied" },
        new SpotRecord { Id = "B8", Row = "B", Number = 8, Status = "free" },
        new SpotRecord { Id = "C1", Row = "C", Number = 1, Status = "free" },
        new SpotRecord { Id = "C2", Row = "C", Number = 2, Status = "free" },
        new SpotRecord { Id = "C3", Row = "C", Number = 3, Status = "occupied" },
        new SpotRecord { Id = "C4", Row = "C", Number = 4, Status = "free" },
        new SpotRecord { Id = "C5", Row = "C", Number = 5, Status = "free" },
        new SpotRecord { Id = "C6", Row = "C", Number = 6, Status = "reserved" },
        new SpotRecord { Id = "C7", Row = "C", Number = 7, Status = "free", IsHandicap = true },
        new SpotRecord { Id = "C8", Row = "C", Number = 8, Status = "disabled", IsHandicap = true },
        new SpotRecord { Id = "D1", Row = "D", Number = 1, Status = "occupied" },
        new SpotRecord { Id = "D2", Row = "D", Number = 2, Status = "free" },
        new SpotRecord { Id = "D3", Row = "D", Number = 3, Status = "free" },
        new SpotRecord { Id = "D4", Row = "D", Number = 4, Status = "occupied" },
        new SpotRecord { Id = "D5", Row = "D", Number = 5, Status = "free" },
        new SpotRecord { Id = "D6", Row = "D", Number = 6, Status = "free" },
        new SpotRecord { Id = "D7", Row = "D", Number = 7, Status = "occupied" },
        new SpotRecord { Id = "D8", Row = "D", Number = 8, Status = "free" },
    ];

    public UserRecord RegisterUser(string email, string name, string password)
    {
        lock (_sync)
        {
            if (_usersByEmail.ContainsKey(email))
                throw new InvalidOperationException("Email already registered");

            var user = new UserRecord
            {
                Id = Guid.NewGuid(),
                Email = email,
                Name = name,
                PasswordHash = _passwordHasher.HashPassword(email, password),
                PointsBalance = 2450,
                BookingsCountCompleted = 18,
                SavedByn = 2100,
            };
            _usersByEmail[email] = user;
            _usersById[user.Id] = user;
            return user;
        }
    }

    public UserRecord? FindUserByEmail(string email)
    {
        lock (_sync)
        {
            return _usersByEmail.TryGetValue(email, out var u) ? u : null;
        }
    }

    public UserRecord? FindUserById(Guid id)
    {
        lock (_sync)
        {
            return _usersById.TryGetValue(id, out var u) ? u : null;
        }
    }

    public bool VerifyPassword(UserRecord user, string password)
    {
        var result = _passwordHasher.VerifyHashedPassword(user.Email, user.PasswordHash, password);
        return result is PasswordVerificationResult.Success or PasswordVerificationResult.SuccessRehashNeeded;
    }

    public IReadOnlyList<ParkingLotRecord> GetLots()
    {
        lock (_sync)
        {
            return _lots.Select(l => CloneLotWithCounts(l)).ToList();
        }
    }

    private ParkingLotRecord CloneLotWithCounts(ParkingLotRecord lot)
    {
        var spots = _spotsByLot[lot.Id];
        var free = spots.Count(s => s.Status == "free");
        return new ParkingLotRecord
        {
            Id = lot.Id,
            Name = lot.Name,
            Address = lot.Address,
            Distance = lot.Distance,
            PricePerHour = lot.PricePerHour,
            TotalSpots = spots.Count,
            FreeSpots = free,
            Rating = lot.Rating,
            Type = lot.Type,
            Lat = lot.Lat,
            Lng = lot.Lng,
            Level = lot.Level,
        };
    }

    public int CountFreeSpots(int lotId)
    {
        lock (_sync)
        {
            if (!_spotsByLot.TryGetValue(lotId, out var spots))
                return 0;
            return spots.Count(s => s.Status == "free");
        }
    }

    public ParkingLotRecord? GetLot(int lotId)
    {
        lock (_sync)
        {
            var lot = _lots.FirstOrDefault(l => l.Id == lotId);
            return lot is null ? null : CloneLotWithCounts(lot);
        }
    }

    public IReadOnlyList<SpotRecord> GetSpots(int lotId)
    {
        lock (_sync)
        {
            if (!_spotsByLot.TryGetValue(lotId, out var spots))
                return [];
            return spots.Select(s => new SpotRecord
            {
                Id = s.Id,
                Row = s.Row,
                Number = s.Number,
                Status = s.Status,
                IsHandicap = s.IsHandicap,
            }).ToList();
        }
    }

    public BookingRecord CreateBooking(Guid userId, int parkingLotId, string spotId, string paymentType)
    {
        lock (_sync)
        {
            if (_activeBookingByUser.ContainsKey(userId))
                throw new InvalidOperationException("Active booking already exists");

            var lot = _lots.FirstOrDefault(l => l.Id == parkingLotId)
                ?? throw new InvalidOperationException("Parking lot not found");

            if (!_spotsByLot.TryGetValue(parkingLotId, out var spots))
                throw new InvalidOperationException("Spots not found");

            var spot = spots.FirstOrDefault(s => s.Id == spotId)
                ?? throw new InvalidOperationException("Spot not found");

            if (spot.Status != "free")
                throw new InvalidOperationException("Spot is not available");

            spot.Status = "reserved";

            var amountByn = paymentType == "money" ? lot.PricePerHour : 0;
            var amountPoints = paymentType == "points" ? lot.PricePerHour * 2 : 0;

            var booking = new BookingRecord
            {
                Id = Guid.NewGuid(),
                PublicId = $"bk_{Guid.NewGuid().ToString("N")[..12]}",
                UserId = userId,
                ParkingLotId = parkingLotId,
                SpotId = spotId,
                PaymentType = paymentType,
                CreatedAt = DateTimeOffset.UtcNow,
                ExpiresAt = DateTimeOffset.UtcNow.AddMinutes(10),
                AmountByn = amountByn,
                AmountPoints = amountPoints,
            };
            _activeBookingByUser[userId] = booking;
            return booking;
        }
    }

    public bool TryGetActiveBooking(Guid userId, out BookingRecord? booking)
    {
        lock (_sync)
        {
            if (_activeBookingByUser.TryGetValue(userId, out var b))
            {
                booking = b;
                return true;
            }

            booking = null;
            return false;
        }
    }

    public void CancelActiveBooking(Guid userId)
    {
        lock (_sync)
        {
            if (!_activeBookingByUser.TryGetValue(userId, out var booking))
                return;

            if (_spotsByLot.TryGetValue(booking.ParkingLotId, out var spots))
            {
                var spot = spots.FirstOrDefault(s => s.Id == booking.SpotId);
                if (spot is not null && spot.Status == "reserved")
                    spot.Status = "free";
            }

            _activeBookingByUser.Remove(userId);
        }
    }

    public string? GetLotName(int lotId)
    {
        lock (_sync)
        {
            return _lots.FirstOrDefault(l => l.Id == lotId)?.Name;
        }
    }

    public string? GetLotAddress(int lotId)
    {
        lock (_sync)
        {
            return _lots.FirstOrDefault(l => l.Id == lotId)?.Address;
        }
    }

    public string? GetLotLevel(int lotId)
    {
        lock (_sync)
        {
            return _lots.FirstOrDefault(l => l.Id == lotId)?.Level;
        }
    }

    public int GetPricePerHour(int lotId)
    {
        lock (_sync)
        {
            return _lots.FirstOrDefault(l => l.Id == lotId)?.PricePerHour ?? 150;
        }
    }
}
