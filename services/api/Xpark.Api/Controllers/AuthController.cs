using System.Security.Claims;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Xpark.Api.DTOs;
using Xpark.Api.Infrastructure;
using Xpark.Api.Services;

namespace Xpark.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
public class AuthController : ControllerBase
{
    private readonly XparkDataStore _store;
    private readonly JwtTokenService _jwt;

    public AuthController(XparkDataStore store, JwtTokenService jwt)
    {
        _store = store;
        _jwt = jwt;
    }

    [HttpPost("register")]
    [ProducesResponseType(typeof(AuthResponse), StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status400BadRequest)]
    public ActionResult<AuthResponse> Register([FromBody] RegisterRequest? request)
    {
        if (request is null)
            return BadRequest(new { error = "Ожидается JSON: email, name, password" });

        try
        {
            var user = _store.RegisterUser(request.Email.Trim(), request.Name.Trim(), request.Password);
            var (token, exp) = _jwt.CreateAccessToken(user.Id, user.Email, user.Name);
            return Ok(new AuthResponse { AccessToken = token, ExpiresInSeconds = exp });
        }
        catch (InvalidOperationException ex)
        {
            return BadRequest(new { error = ex.Message });
        }
    }

    [HttpPost("login")]
    [ProducesResponseType(typeof(AuthResponse), StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status401Unauthorized)]
    public ActionResult<AuthResponse> Login([FromBody] LoginRequest? request)
    {
        if (request is null)
            return BadRequest(new { error = "Ожидается JSON: email, password" });

        var user = _store.FindUserByEmail(request.Email.Trim());
        if (user is null || !_store.VerifyPassword(user, request.Password))
            return Unauthorized(new { error = "Неверный email или пароль" });

        var (token, exp) = _jwt.CreateAccessToken(user.Id, user.Email, user.Name);
        return Ok(new AuthResponse { AccessToken = token, ExpiresInSeconds = exp });
    }

    [Authorize]
    [HttpGet("me")]
    [ProducesResponseType(typeof(MeResponse), StatusCodes.Status200OK)]
    public ActionResult<MeResponse> Me()
    {
        var sub = User.FindFirstValue(ClaimTypes.NameIdentifier);
        if (sub is null || !Guid.TryParse(sub, out var userId))
            return Unauthorized();

        var user = _store.FindUserById(userId);
        if (user is null)
            return Unauthorized();

        return Ok(new MeResponse
        {
            Id = user.Id,
            Email = user.Email,
            Name = user.Name,
            PointsBalance = user.PointsBalance,
            BookingsCount = user.BookingsCountCompleted,
            SavedByn = user.SavedByn,
        });
    }
}
