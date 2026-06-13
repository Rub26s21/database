using System.Text;
using System.Security.Claims;
using System.IdentityModel.Tokens.Jwt;
using Microsoft.IdentityModel.Tokens;

namespace CampusConnect.Api.Services;

/// <summary>
/// JWT token generation and validation service.
/// </summary>
public static class JwtService
{
    private static string _secret = string.Empty;
    private static string _issuer = string.Empty;
    private static string _audience = string.Empty;
    private static int _expiryDays = 7;

    public static void Configure(string secret, string issuer, string audience, int expiryDays)
    {
        _secret = secret;
        _issuer = issuer;
        _audience = audience;
        _expiryDays = expiryDays;
    }

    /// <summary>
    /// Generate a JWT token for the authenticated user.
    /// </summary>
    public static string GenerateToken(string username, string email, string role, int? refId)
    {
        var tokenHandler = new JwtSecurityTokenHandler();
        var key = Encoding.ASCII.GetBytes(_secret);

        var claims = new List<Claim>
        {
            new Claim(ClaimTypes.Name, username),
            new Claim(ClaimTypes.Email, email),
            new Claim(ClaimTypes.Role, role),
            new Claim("RefID", refId?.ToString() ?? "")
        };

        var tokenDescriptor = new SecurityTokenDescriptor
        {
            Subject = new ClaimsIdentity(claims),
            Expires = DateTime.UtcNow.AddDays(_expiryDays),
            Issuer = _issuer,
            Audience = _audience,
            SigningCredentials = new SigningCredentials(
                new SymmetricSecurityKey(key),
                SecurityAlgorithms.HmacSha256Signature)
        };

        var token = tokenHandler.CreateToken(tokenDescriptor);
        return tokenHandler.WriteToken(token);
    }

    /// <summary>
    /// Get the symmetric security key for token validation.
    /// </summary>
    public static SymmetricSecurityKey GetSecurityKey()
    {
        return new SymmetricSecurityKey(Encoding.ASCII.GetBytes(_secret));
    }
}
