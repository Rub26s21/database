using System.Security.Claims;
using CampusConnect.Api.Data;
using Npgsql;

namespace CampusConnect.Api.Endpoints;

/// <summary>
/// Announcement API endpoints for viewing and creating announcements.
/// </summary>
public static class AnnouncementEndpoints
{
    public static void Map(WebApplication app)
    {
        var announcements = app.MapGroup("/api/announcements").RequireAuthorization();

        // ── GET /api/announcements ──
        announcements.MapGet("/", async (ClaimsPrincipal user) =>
        {
            var role = user.FindFirst(ClaimTypes.Role)?.Value ?? "Student";

            using var conn = new NpgsqlConnection(DbConnectionFactory.ConnectionString);
            await conn.OpenAsync();

            using var cmd = new NpgsqlCommand(
                @"SELECT AnnouncementID, Title, Description, CreatedBy, CreatedDate, RoleVisibility
                  FROM Announcements 
                  WHERE RoleVisibility = 'All' OR RoleVisibility = @Role
                  ORDER BY CreatedDate DESC", conn);
            cmd.Parameters.AddWithValue("@Role", role);

            var list = new List<object>();
            using var reader = await cmd.ExecuteReaderAsync();
            while (await reader.ReadAsync())
            {
                list.Add(new
                {
                    announcementID = reader.GetInt32(0),
                    title = reader.GetString(1),
                    description = reader.GetString(2),
                    createdBy = reader.GetString(3),
                    createdDate = reader.GetDateTime(4),
                    roleVisibility = reader.GetString(5)
                });
            }

            return Results.Json(list);
        });

        // ── POST /api/announcements ──
        announcements.MapPost("/", async (ClaimsPrincipal user, HttpContext context) =>
        {
            var role = user.FindFirst(ClaimTypes.Role)?.Value;
            if (role != "Admin" && role != "Faculty")
                return Results.Forbid();

            var body = await context.Request.ReadFromJsonAsync<AnnouncementRequest>();
            if (body == null || string.IsNullOrWhiteSpace(body.Title))
                return Results.BadRequest(new { message = "Title and description are required" });

            using var conn = new NpgsqlConnection(DbConnectionFactory.ConnectionString);
            await conn.OpenAsync();

            using var cmd = new NpgsqlCommand(
                @"INSERT INTO Announcements (Title, Description, CreatedBy, CreatedDate, RoleVisibility) 
                  VALUES (@Title, @Desc, @Author, CURRENT_TIMESTAMP, @Visibility) RETURNING AnnouncementID", conn);
            cmd.Parameters.AddWithValue("@Title", body.Title);
            cmd.Parameters.AddWithValue("@Desc", body.Description ?? "");
            cmd.Parameters.AddWithValue("@Author", user.Identity?.Name ?? "System");
            cmd.Parameters.AddWithValue("@Visibility", body.Visibility ?? "All");

            int id = Convert.ToInt32(await cmd.ExecuteScalarAsync());
            return Results.Ok(new { message = "Announcement published", announcementID = id });
        });

        // ── DELETE /api/announcements/{id} ──
        announcements.MapDelete("/{id}", async (int id, ClaimsPrincipal user) =>
        {
            var role = user.FindFirst(ClaimTypes.Role)?.Value;
            if (role != "Admin")
                return Results.Forbid();

            using var conn = new NpgsqlConnection(DbConnectionFactory.ConnectionString);
            await conn.OpenAsync();

            using var cmd = new NpgsqlCommand("DELETE FROM Announcements WHERE AnnouncementID = @ID", conn);
            cmd.Parameters.AddWithValue("@ID", id);
            int rows = await cmd.ExecuteNonQueryAsync();
            return rows > 0 ? Results.Ok(new { message = "Announcement deleted" }) : Results.NotFound();
        });
    }

    record AnnouncementRequest(string Title, string? Description, string? Visibility);
}
