using System.Text;
using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.IdentityModel.Tokens;
using CampusConnect.Api.Data;
using CampusConnect.Api.Endpoints;
using CampusConnect.Api.Middleware;
using CampusConnect.Api.Services;

// ══════════════════════════════════════════════════════════════
//  CampusConnect – Smart Academic Management System
//  ASP.NET Core Web API Entry Point
// ══════════════════════════════════════════════════════════════

var builder = WebApplication.CreateBuilder(args);

// ── Initialize Database Connection ──────────────────────────
DbConnectionFactory.Initialize();

// ── Configure JWT Settings ──────────────────────────────────
var jwtConfig = builder.Configuration.GetSection("Jwt");
string jwtSecret = jwtConfig["Secret"] ?? "CampusConnectSuperSecretSecurityKey2026!@#$%^&*()VeryLongKeyForHmac512";
string jwtIssuer = jwtConfig["Issuer"] ?? "CampusConnect";
string jwtAudience = jwtConfig["Audience"] ?? "CampusConnectUsers";
int jwtExpiryDays = int.Parse(jwtConfig["ExpiryInDays"] ?? "7");

JwtService.Configure(jwtSecret, jwtIssuer, jwtAudience, jwtExpiryDays);

// ── Configure Authentication ────────────────────────────────
builder.Services.AddAuthentication(options =>
{
    options.DefaultAuthenticateScheme = JwtBearerDefaults.AuthenticationScheme;
    options.DefaultChallengeScheme = JwtBearerDefaults.AuthenticationScheme;
})
.AddJwtBearer(options =>
{
    options.RequireHttpsMetadata = false;
    options.SaveToken = true;
    options.TokenValidationParameters = new TokenValidationParameters
    {
        ValidateIssuerSigningKey = true,
        IssuerSigningKey = new SymmetricSecurityKey(Encoding.ASCII.GetBytes(jwtSecret)),
        ValidateIssuer = true,
        ValidIssuer = jwtIssuer,
        ValidateAudience = true,
        ValidAudience = jwtAudience,
        ValidateLifetime = true,
        ClockSkew = TimeSpan.FromMinutes(5)
    };
});

// ── Configure Authorization Policies ────────────────────────
builder.Services.AddAuthorization(options =>
{
    options.AddPolicy("AdminOnly", policy => policy.RequireRole("Admin"));
    options.AddPolicy("FacultyOnly", policy => policy.RequireRole("Faculty"));
    options.AddPolicy("StudentOnly", policy => policy.RequireRole("Student"));
    options.AddPolicy("FacultyOrAdmin", policy => policy.RequireRole("Faculty", "Admin"));
});

// ── Configure CORS ──────────────────────────────────────────
builder.Services.AddCors(options =>
{
    options.AddDefaultPolicy(policy =>
    {
        policy.AllowAnyOrigin()
              .AllowAnyHeader()
              .AllowAnyMethod();
    });
});

// ── Build Application ───────────────────────────────────────
var app = builder.Build();

// ── Initialize Database Schema & Seed Data ──────────────────
try
{
    DbInitializer.Initialize(DbConnectionFactory.ConnectionString);
}
catch (Exception ex)
{
    Console.WriteLine($"⚠️  Database initialization failed: {ex.Message}");
    Console.WriteLine("The application will continue, but some features may not work.");
    Console.WriteLine("Please check your connection string and database availability.");
}

// ── Middleware Pipeline ─────────────────────────────────────
app.UseMiddleware<ErrorHandlingMiddleware>();

// Serve React frontend from wwwroot
app.UseDefaultFiles();
app.UseStaticFiles();

app.UseCors();
app.UseAuthentication();
app.UseAuthorization();

// ── Map API Endpoints ───────────────────────────────────────
AuthEndpoints.Map(app);
AdminEndpoints.Map(app);
FacultyEndpoints.Map(app);
StudentEndpoints.Map(app);
AnnouncementEndpoints.Map(app);
AiEndpoints.Map(app);
ReportEndpoints.Map(app);

// ── Fallback to index.html for SPA routing ──────────────────
app.MapFallbackToFile("index.html");

// ── Start Server ────────────────────────────────────────────
Console.WriteLine();
Console.WriteLine("╔══════════════════════════════════════════════════════════════╗");
Console.WriteLine("║         🎓 CampusConnect is running!                        ║");
Console.WriteLine("║         URL: http://localhost:5000                           ║");
Console.WriteLine("║                                                              ║");
Console.WriteLine("║  Default Credentials:                                        ║");
Console.WriteLine("║    Admin:   admin / Admin@123                                ║");
Console.WriteLine("║    Faculty: faculty / Faculty@123                            ║");
Console.WriteLine("║    Student: student / Student@123                            ║");
Console.WriteLine("╚══════════════════════════════════════════════════════════════╝");
Console.WriteLine();

app.Run("http://localhost:5000");
