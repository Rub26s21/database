using System.Security.Claims;
using CampusConnect.Api.Data;
using CampusConnect.Api.Services;
using Npgsql;

namespace CampusConnect.Api.Endpoints;

/// <summary>
/// Authentication API endpoints: login, register, forgot password, reset password, profile.
/// </summary>
public static class AuthEndpoints
{
    public static void Map(WebApplication app)
    {
        var auth = app.MapGroup("/api/auth");

        // ── POST /api/auth/login ──
        auth.MapPost("/login", async (HttpContext context) =>
        {
            var body = await context.Request.ReadFromJsonAsync<LoginRequest>();
            if (body == null || string.IsNullOrWhiteSpace(body.Username) || string.IsNullOrWhiteSpace(body.Password))
                return Results.BadRequest(new { message = "Username and password are required" });

            using var conn = new NpgsqlConnection(DbConnectionFactory.ConnectionString);
            await conn.OpenAsync();

            using var cmd = new NpgsqlCommand(
                "SELECT UserID, Email, Username, PasswordHash, Role, RefID FROM Users WHERE Username = @Username OR Email = @Username",
                conn);
            cmd.Parameters.AddWithValue("@Username", body.Username);

            using var reader = await cmd.ExecuteReaderAsync();
            if (await reader.ReadAsync())
            {
                int userId = reader.GetInt32(0);
                string email = reader.GetString(1);
                string username = reader.GetString(2);
                string hash = reader.GetString(3);
                string role = reader.GetString(4);
                int? refId = reader.IsDBNull(5) ? null : reader.GetInt32(5);

                if (SecurityService.VerifyPassword(body.Password, hash))
                {
                    string token = JwtService.GenerateToken(username, email, role, refId);

                    // Log audit
                    await reader.CloseAsync();
                    using var logCmd = new NpgsqlCommand(
                        "INSERT INTO AuditLogs (Actor, Action, Details) VALUES (@Actor, 'Login', @Details)", conn);
                    logCmd.Parameters.AddWithValue("@Actor", username);
                    logCmd.Parameters.AddWithValue("@Details", $"User {username} logged in successfully");
                    await logCmd.ExecuteNonQueryAsync();

                    return Results.Ok(new { token, role, username, email, userId, refId });
                }
            }

            return Results.Json(new { message = "Invalid username or password" }, statusCode: 401);
        }).AllowAnonymous();

        // ── POST /api/auth/register ──
        auth.MapPost("/register", async (HttpContext context) =>
        {
            var body = await context.Request.ReadFromJsonAsync<RegisterRequest>();
            if (body == null) return Results.BadRequest(new { message = "Invalid request body" });

            // Validate required fields
            if (string.IsNullOrWhiteSpace(body.Username) || string.IsNullOrWhiteSpace(body.Email) ||
                string.IsNullOrWhiteSpace(body.Password) || string.IsNullOrWhiteSpace(body.Role))
                return Results.BadRequest(new { message = "All fields are required" });

            if (body.Password.Length < 6)
                return Results.BadRequest(new { message = "Password must be at least 6 characters" });

            var validRoles = new[] { "Admin", "Faculty", "Student" };
            if (!validRoles.Contains(body.Role))
                return Results.BadRequest(new { message = "Invalid role. Must be Admin, Faculty, or Student" });

            using var conn = new NpgsqlConnection(DbConnectionFactory.ConnectionString);
            await conn.OpenAsync();

            // Check for existing user
            using var checkCmd = new NpgsqlCommand(
                "SELECT COUNT(*) FROM Users WHERE Username = @Username OR Email = @Email", conn);
            checkCmd.Parameters.AddWithValue("@Username", body.Username);
            checkCmd.Parameters.AddWithValue("@Email", body.Email);
            long existingCount = Convert.ToInt64(await checkCmd.ExecuteScalarAsync());

            if (existingCount > 0)
                return Results.Conflict(new { message = "Username or email already exists" });

            string hash = SecurityService.HashPassword(body.Password);

            using var cmd = new NpgsqlCommand(
                "INSERT INTO Users (Email, Username, PasswordHash, Role) VALUES (@Email, @Username, @Hash, @Role) RETURNING UserID",
                conn);
            cmd.Parameters.AddWithValue("@Email", body.Email);
            cmd.Parameters.AddWithValue("@Username", body.Username);
            cmd.Parameters.AddWithValue("@Hash", hash);
            cmd.Parameters.AddWithValue("@Role", body.Role);

            int userId = Convert.ToInt32(await cmd.ExecuteScalarAsync());

            // Audit log
            using var logCmd = new NpgsqlCommand(
                "INSERT INTO AuditLogs (Actor, Action, Details) VALUES ('System', 'Registration', @Details)", conn);
            logCmd.Parameters.AddWithValue("@Details", $"New user registered: {body.Username} ({body.Role})");
            await logCmd.ExecuteNonQueryAsync();

            return Results.Ok(new { message = "Registration successful", userId });
        }).AllowAnonymous();

        // ── POST /api/auth/forgot-password ──
        auth.MapPost("/forgot-password", async (HttpContext context) =>
        {
            var body = await context.Request.ReadFromJsonAsync<ForgotPasswordRequest>();
            if (body == null || string.IsNullOrWhiteSpace(body.Email))
                return Results.BadRequest(new { message = "Email is required" });

            using var conn = new NpgsqlConnection(DbConnectionFactory.ConnectionString);
            await conn.OpenAsync();

            string resetToken = SecurityService.GenerateResetToken();
            DateTime expiry = DateTime.UtcNow.AddHours(1);

            using var cmd = new NpgsqlCommand(
                "UPDATE Users SET ResetToken = @Token, ResetTokenExpiry = @Expiry WHERE Email = @Email", conn);
            cmd.Parameters.AddWithValue("@Token", resetToken);
            cmd.Parameters.AddWithValue("@Expiry", expiry);
            cmd.Parameters.AddWithValue("@Email", body.Email);

            int rows = await cmd.ExecuteNonQueryAsync();

            // Always return success to prevent email enumeration
            return Results.Ok(new
            {
                message = "If an account exists with that email, a password reset link has been sent.",
                // In development, return the token for testing
                resetToken = rows > 0 ? resetToken : null
            });
        }).AllowAnonymous();

        // ── POST /api/auth/reset-password ──
        auth.MapPost("/reset-password", async (HttpContext context) =>
        {
            var body = await context.Request.ReadFromJsonAsync<ResetPasswordRequest>();
            if (body == null || string.IsNullOrWhiteSpace(body.Token) || string.IsNullOrWhiteSpace(body.NewPassword))
                return Results.BadRequest(new { message = "Token and new password are required" });

            if (body.NewPassword.Length < 6)
                return Results.BadRequest(new { message = "Password must be at least 6 characters" });

            using var conn = new NpgsqlConnection(DbConnectionFactory.ConnectionString);
            await conn.OpenAsync();

            // Verify token
            using var checkCmd = new NpgsqlCommand(
                "SELECT UserID, Username FROM Users WHERE ResetToken = @Token AND ResetTokenExpiry > @Now", conn);
            checkCmd.Parameters.AddWithValue("@Token", body.Token);
            checkCmd.Parameters.AddWithValue("@Now", DateTime.UtcNow);

            using var reader = await checkCmd.ExecuteReaderAsync();
            if (!await reader.ReadAsync())
                return Results.BadRequest(new { message = "Invalid or expired reset token" });

            int userId = reader.GetInt32(0);
            string username = reader.GetString(1);
            await reader.CloseAsync();

            // Update password and clear token
            string newHash = SecurityService.HashPassword(body.NewPassword);
            using var updateCmd = new NpgsqlCommand(
                "UPDATE Users SET PasswordHash = @Hash, ResetToken = NULL, ResetTokenExpiry = NULL WHERE UserID = @ID",
                conn);
            updateCmd.Parameters.AddWithValue("@Hash", newHash);
            updateCmd.Parameters.AddWithValue("@ID", userId);
            await updateCmd.ExecuteNonQueryAsync();

            // Audit log
            using var logCmd = new NpgsqlCommand(
                "INSERT INTO AuditLogs (Actor, Action, Details) VALUES (@Actor, 'Password Reset', @Details)", conn);
            logCmd.Parameters.AddWithValue("@Actor", username);
            logCmd.Parameters.AddWithValue("@Details", $"Password reset completed for user {username}");
            await logCmd.ExecuteNonQueryAsync();

            return Results.Ok(new { message = "Password reset successful. You can now login with your new password." });
        }).AllowAnonymous();

        // ── GET /api/auth/profile ──
        auth.MapGet("/profile", async (ClaimsPrincipal user) =>
        {
            var username = user.Identity?.Name;
            var role = user.FindFirst(ClaimTypes.Role)?.Value;
            var email = user.FindFirst(ClaimTypes.Email)?.Value;
            var refIdStr = user.FindFirst("RefID")?.Value;
            int? refId = string.IsNullOrEmpty(refIdStr) ? null : int.Parse(refIdStr);

            var profile = new Dictionary<string, object?>
            {
                { "username", username },
                { "email", email },
                { "role", role },
                { "refId", refId }
            };

            // Fetch additional profile info based on role
            if (refId.HasValue)
            {
                using var conn = new NpgsqlConnection(DbConnectionFactory.ConnectionString);
                await conn.OpenAsync();

                if (role == "Student")
                {
                    using var cmd = new NpgsqlCommand(
                        @"SELECT s.FirstName, s.LastName, s.Email, s.PhoneNumber, s.DateOfBirth, d.DepartmentName 
                          FROM Students s LEFT JOIN Departments d ON s.DepartmentID = d.DepartmentID 
                          WHERE s.StudentID = @ID", conn);
                    cmd.Parameters.AddWithValue("@ID", refId.Value);
                    using var reader = await cmd.ExecuteReaderAsync();
                    if (await reader.ReadAsync())
                    {
                        profile["firstName"] = reader.GetString(0);
                        profile["lastName"] = reader.GetString(1);
                        profile["studentEmail"] = reader.IsDBNull(2) ? null : reader.GetString(2);
                        profile["phoneNumber"] = reader.IsDBNull(3) ? null : reader.GetString(3);
                        profile["dateOfBirth"] = reader.IsDBNull(4) ? null : reader.GetDateTime(4).ToString("yyyy-MM-dd");
                        profile["department"] = reader.IsDBNull(5) ? null : reader.GetString(5);
                    }
                }
                else if (role == "Faculty")
                {
                    using var cmd = new NpgsqlCommand(
                        @"SELECT f.FacultyName, f.Email, d.DepartmentName 
                          FROM Faculty f LEFT JOIN Departments d ON f.DepartmentID = d.DepartmentID 
                          WHERE f.FacultyID = @ID", conn);
                    cmd.Parameters.AddWithValue("@ID", refId.Value);
                    using var reader = await cmd.ExecuteReaderAsync();
                    if (await reader.ReadAsync())
                    {
                        profile["facultyName"] = reader.GetString(0);
                        profile["facultyEmail"] = reader.IsDBNull(1) ? null : reader.GetString(1);
                        profile["department"] = reader.IsDBNull(2) ? null : reader.GetString(2);
                    }
                }
            }

            return Results.Json(profile);
        }).RequireAuthorization();
    }

    // ── Request DTOs ──
    record LoginRequest(string Username, string Password);
    record RegisterRequest(string Username, string Email, string Password, string Role);
    record ForgotPasswordRequest(string Email);
    record ResetPasswordRequest(string Token, string NewPassword);
}
