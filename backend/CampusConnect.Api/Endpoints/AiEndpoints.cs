using System.Security.Claims;
using CampusConnect.Api.Data;
using CampusConnect.Api.Services;
using Npgsql;

namespace CampusConnect.Api.Endpoints;

/// <summary>
/// AI feature endpoints: chatbot, resume analyzer, performance prediction, study recommendations.
/// </summary>
public static class AiEndpoints
{
    public static void Map(WebApplication app)
    {
        var ai = app.MapGroup("/api/ai").RequireAuthorization();

        // ── POST /api/ai/chat ──
        ai.MapPost("/chat", async (HttpContext context) =>
        {
            var body = await context.Request.ReadFromJsonAsync<ChatRequest>();
            if (body == null || string.IsNullOrWhiteSpace(body.Message))
                return Results.BadRequest(new { message = "Message is required" });

            var response = AiService.GetChatResponse(body.Message);
            return Results.Json(response);
        });

        // ── POST /api/ai/resume-analyze ──
        ai.MapPost("/resume-analyze", async (HttpContext context) =>
        {
            var body = await context.Request.ReadFromJsonAsync<ResumeRequest>();
            if (body == null || string.IsNullOrWhiteSpace(body.ResumeText))
                return Results.BadRequest(new { message = "Resume text is required" });

            var result = AiService.AnalyzeResume(body.ResumeText);
            return Results.Json(result);
        });

        // ── POST /api/ai/predict ──
        ai.MapPost("/predict", async (ClaimsPrincipal user, HttpContext context) =>
        {
            var body = await context.Request.ReadFromJsonAsync<PredictRequest>();
            int studentId = body?.StudentID ?? 0;

            if (studentId <= 0)
            {
                var refIdStr = user.FindFirst("RefID")?.Value;
                studentId = string.IsNullOrEmpty(refIdStr) ? 0 : int.Parse(refIdStr);
            }

            if (studentId <= 0)
                return Results.BadRequest(new { message = "Student ID is required" });

            using var conn = new NpgsqlConnection(DbConnectionFactory.ConnectionString);
            await conn.OpenAsync();

            // Get GPA
            using var gpaCmd = new NpgsqlCommand(
                "SELECT COALESCE(AVG(GPA), 0) FROM Enrollments WHERE StudentID = @ID AND GPA IS NOT NULL", conn);
            gpaCmd.Parameters.AddWithValue("@ID", studentId);
            decimal gpa = Convert.ToDecimal(await gpaCmd.ExecuteScalarAsync());

            // Get attendance rate
            using var totalCmd = new NpgsqlCommand("SELECT COUNT(*) FROM Attendance WHERE StudentID = @ID", conn);
            totalCmd.Parameters.AddWithValue("@ID", studentId);
            long total = Convert.ToInt64(await totalCmd.ExecuteScalarAsync());

            double attendanceRate = 85.0;
            if (total > 0)
            {
                using var presentCmd = new NpgsqlCommand(
                    "SELECT COUNT(*) FROM Attendance WHERE StudentID = @ID AND Status = 'Present'", conn);
                presentCmd.Parameters.AddWithValue("@ID", studentId);
                long present = Convert.ToInt64(await presentCmd.ExecuteScalarAsync());
                attendanceRate = Math.Round((double)present / total * 100, 1);
            }

            // Get courses completed
            using var courseCmd = new NpgsqlCommand(
                "SELECT COUNT(*) FROM Enrollments WHERE StudentID = @ID AND Marks IS NOT NULL", conn);
            courseCmd.Parameters.AddWithValue("@ID", studentId);
            int coursesCompleted = Convert.ToInt32(await courseCmd.ExecuteScalarAsync());

            var result = AiService.PredictPerformance(gpa, attendanceRate, coursesCompleted);
            return Results.Json(result);
        });

        // ── GET /api/ai/recommendations ──
        ai.MapGet("/recommendations", async (ClaimsPrincipal user) =>
        {
            var refIdStr = user.FindFirst("RefID")?.Value;
            int studentId = string.IsNullOrEmpty(refIdStr) ? 0 : int.Parse(refIdStr);

            if (studentId <= 0)
                return Results.BadRequest(new { message = "Student reference required" });

            using var conn = new NpgsqlConnection(DbConnectionFactory.ConnectionString);
            await conn.OpenAsync();

            // Get GPA
            using var gpaCmd = new NpgsqlCommand(
                "SELECT COALESCE(AVG(GPA), 0) FROM Enrollments WHERE StudentID = @ID AND GPA IS NOT NULL", conn);
            gpaCmd.Parameters.AddWithValue("@ID", studentId);
            decimal gpa = Convert.ToDecimal(await gpaCmd.ExecuteScalarAsync());

            // Get course performance
            var coursePerformance = new List<(string courseName, decimal marks)>();
            using var cmd = new NpgsqlCommand(
                @"SELECT c.CourseName, COALESCE(e.Marks, 0) FROM Enrollments e 
                  JOIN Courses c ON e.CourseID = c.CourseID WHERE e.StudentID = @ID", conn);
            cmd.Parameters.AddWithValue("@ID", studentId);

            using var reader = await cmd.ExecuteReaderAsync();
            while (await reader.ReadAsync())
                coursePerformance.Add((reader.GetString(0), reader.GetDecimal(1)));

            var result = AiService.GetStudyRecommendations(gpa, coursePerformance);
            return Results.Json(result);
        });
    }

    record ChatRequest(string Message);
    record ResumeRequest(string ResumeText);
    record PredictRequest(int StudentID);
}
