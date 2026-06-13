using System.Security.Claims;
using CampusConnect.Api.Data;
using CampusConnect.Api.Services;
using Npgsql;

namespace CampusConnect.Api.Endpoints;

/// <summary>
/// Faculty API endpoints for managing courses, attendance, marks, and student performance.
/// </summary>
public static class FacultyEndpoints
{
    public static void Map(WebApplication app)
    {
        var faculty = app.MapGroup("/api/faculty").RequireAuthorization("FacultyOnly");

        // ── GET /api/faculty/dashboard ──
        faculty.MapGet("/dashboard", async (ClaimsPrincipal user) =>
        {
            var refIdStr = user.FindFirst("RefID")?.Value;
            int? facultyId = string.IsNullOrEmpty(refIdStr) ? null : int.Parse(refIdStr);

            using var conn = new NpgsqlConnection(DbConnectionFactory.ConnectionString);
            await conn.OpenAsync();

            // Courses assigned to this faculty
            long courseCount = 0;
            long totalStudents = 0;

            if (facultyId.HasValue)
            {
                using var cmd1 = new NpgsqlCommand("SELECT COUNT(*) FROM Courses WHERE FacultyID = @ID", conn);
                cmd1.Parameters.AddWithValue("@ID", facultyId.Value);
                courseCount = Convert.ToInt64(await cmd1.ExecuteScalarAsync());

                using var cmd2 = new NpgsqlCommand(
                    @"SELECT COUNT(DISTINCT e.StudentID) FROM Enrollments e 
                      JOIN Courses c ON e.CourseID = c.CourseID WHERE c.FacultyID = @ID", conn);
                cmd2.Parameters.AddWithValue("@ID", facultyId.Value);
                totalStudents = Convert.ToInt64(await cmd2.ExecuteScalarAsync());
            }
            else
            {
                using var cmd1 = new NpgsqlCommand("SELECT COUNT(*) FROM Courses", conn);
                courseCount = Convert.ToInt64(await cmd1.ExecuteScalarAsync());

                using var cmd2 = new NpgsqlCommand("SELECT COUNT(DISTINCT StudentID) FROM Enrollments", conn);
                totalStudents = Convert.ToInt64(await cmd2.ExecuteScalarAsync());
            }

            // Average attendance
            long totalAtt = 0, presentAtt = 0;
            if (facultyId.HasValue)
            {
                using var cmd3 = new NpgsqlCommand(
                    "SELECT COUNT(*) FROM Attendance a JOIN Courses c ON a.CourseID = c.CourseID WHERE c.FacultyID = @ID", conn);
                cmd3.Parameters.AddWithValue("@ID", facultyId.Value);
                totalAtt = Convert.ToInt64(await cmd3.ExecuteScalarAsync());

                using var cmd4 = new NpgsqlCommand(
                    "SELECT COUNT(*) FROM Attendance a JOIN Courses c ON a.CourseID = c.CourseID WHERE c.FacultyID = @ID AND a.Status = 'Present'", conn);
                cmd4.Parameters.AddWithValue("@ID", facultyId.Value);
                presentAtt = Convert.ToInt64(await cmd4.ExecuteScalarAsync());
            }
            else
            {
                using var cmd3 = new NpgsqlCommand("SELECT COUNT(*) FROM Attendance", conn);
                totalAtt = Convert.ToInt64(await cmd3.ExecuteScalarAsync());
                using var cmd4 = new NpgsqlCommand("SELECT COUNT(*) FROM Attendance WHERE Status = 'Present'", conn);
                presentAtt = Convert.ToInt64(await cmd4.ExecuteScalarAsync());
            }

            double attendanceRate = totalAtt > 0 ? Math.Round((double)presentAtt / totalAtt * 100, 1) : 0;

            // Pending marks
            string pendingQuery = facultyId.HasValue
                ? "SELECT COUNT(*) FROM Enrollments e JOIN Courses c ON e.CourseID = c.CourseID WHERE c.FacultyID = @ID AND e.Marks IS NULL"
                : "SELECT COUNT(*) FROM Enrollments WHERE Marks IS NULL";
            using var pendCmd = new NpgsqlCommand(pendingQuery, conn);
            if (facultyId.HasValue) pendCmd.Parameters.AddWithValue("@ID", facultyId.Value);
            long pendingMarks = Convert.ToInt64(await pendCmd.ExecuteScalarAsync());

            return Results.Json(new
            {
                courseCount,
                totalStudents,
                attendanceRate,
                pendingMarks
            });
        });

        // ── GET /api/faculty/courses ──
        faculty.MapGet("/courses", async (ClaimsPrincipal user) =>
        {
            var refIdStr = user.FindFirst("RefID")?.Value;
            int? facultyId = string.IsNullOrEmpty(refIdStr) ? null : int.Parse(refIdStr);

            using var conn = new NpgsqlConnection(DbConnectionFactory.ConnectionString);
            await conn.OpenAsync();

            string query = facultyId.HasValue
                ? @"SELECT c.CourseID, c.CourseName, c.Credits, d.DepartmentName,
                           (SELECT COUNT(*) FROM Enrollments e WHERE e.CourseID = c.CourseID) as enrolled
                    FROM Courses c LEFT JOIN Departments d ON c.DepartmentID = d.DepartmentID
                    WHERE c.FacultyID = @ID ORDER BY c.CourseID"
                : @"SELECT c.CourseID, c.CourseName, c.Credits, d.DepartmentName,
                           (SELECT COUNT(*) FROM Enrollments e WHERE e.CourseID = c.CourseID) as enrolled
                    FROM Courses c LEFT JOIN Departments d ON c.DepartmentID = d.DepartmentID ORDER BY c.CourseID";

            using var cmd = new NpgsqlCommand(query, conn);
            if (facultyId.HasValue) cmd.Parameters.AddWithValue("@ID", facultyId.Value);

            var list = new List<object>();
            using var reader = await cmd.ExecuteReaderAsync();
            while (await reader.ReadAsync())
            {
                list.Add(new
                {
                    courseID = reader.GetInt32(0),
                    courseName = reader.GetString(1),
                    credits = reader.GetInt32(2),
                    departmentName = reader.IsDBNull(3) ? "N/A" : reader.GetString(3),
                    enrolledCount = reader.GetInt64(4)
                });
            }

            return Results.Json(list);
        });

        // ── GET /api/faculty/students/{courseId} ──
        faculty.MapGet("/students/{courseId}", async (int courseId) =>
        {
            using var conn = new NpgsqlConnection(DbConnectionFactory.ConnectionString);
            await conn.OpenAsync();

            var list = new List<object>();
            using var cmd = new NpgsqlCommand(
                @"SELECT s.StudentID, s.FirstName, s.LastName, s.Email, e.Marks, e.Grade, e.GPA
                  FROM Enrollments e JOIN Students s ON e.StudentID = s.StudentID
                  WHERE e.CourseID = @CID ORDER BY s.LastName, s.FirstName", conn);
            cmd.Parameters.AddWithValue("@CID", courseId);

            using var reader = await cmd.ExecuteReaderAsync();
            while (await reader.ReadAsync())
            {
                list.Add(new
                {
                    studentID = reader.GetInt32(0),
                    firstName = reader.GetString(1),
                    lastName = reader.GetString(2),
                    email = reader.IsDBNull(3) ? null : reader.GetString(3),
                    marks = reader.IsDBNull(4) ? (decimal?)null : reader.GetDecimal(4),
                    grade = reader.IsDBNull(5) ? null : reader.GetString(5),
                    gpa = reader.IsDBNull(6) ? (decimal?)null : reader.GetDecimal(6)
                });
            }

            return Results.Json(list);
        });

        // ── POST /api/faculty/attendance ──
        faculty.MapPost("/attendance", async (HttpContext context) =>
        {
            var body = await context.Request.ReadFromJsonAsync<AttendanceRequest>();
            if (body == null) return Results.BadRequest(new { message = "Invalid request" });

            using var conn = new NpgsqlConnection(DbConnectionFactory.ConnectionString);
            await conn.OpenAsync();

            using var cmd = new NpgsqlCommand(
                @"INSERT INTO Attendance (StudentID, CourseID, AttendanceDate, Status) 
                  VALUES (@SID, @CID, @Date::DATE, @Status)", conn);
            cmd.Parameters.AddWithValue("@SID", body.StudentID);
            cmd.Parameters.AddWithValue("@CID", body.CourseID);
            cmd.Parameters.AddWithValue("@Date", body.Date);
            cmd.Parameters.AddWithValue("@Status", body.Status);

            await cmd.ExecuteNonQueryAsync();
            return Results.Ok(new { message = "Attendance recorded successfully" });
        });

        // ── POST /api/faculty/attendance/bulk ──
        faculty.MapPost("/attendance/bulk", async (HttpContext context) =>
        {
            var body = await context.Request.ReadFromJsonAsync<BulkAttendanceRequest>();
            if (body == null || body.Records == null || body.Records.Count == 0)
                return Results.BadRequest(new { message = "No attendance records provided" });

            using var conn = new NpgsqlConnection(DbConnectionFactory.ConnectionString);
            await conn.OpenAsync();

            int count = 0;
            foreach (var record in body.Records)
            {
                using var cmd = new NpgsqlCommand(
                    @"INSERT INTO Attendance (StudentID, CourseID, AttendanceDate, Status) 
                      VALUES (@SID, @CID, @Date::DATE, @Status)", conn);
                cmd.Parameters.AddWithValue("@SID", record.StudentID);
                cmd.Parameters.AddWithValue("@CID", record.CourseID);
                cmd.Parameters.AddWithValue("@Date", record.Date);
                cmd.Parameters.AddWithValue("@Status", record.Status);
                await cmd.ExecuteNonQueryAsync();
                count++;
            }

            return Results.Ok(new { message = $"{count} attendance records saved", count });
        });

        // ── GET /api/faculty/attendance/{courseId} ──
        faculty.MapGet("/attendance/{courseId}", async (int courseId) =>
        {
            using var conn = new NpgsqlConnection(DbConnectionFactory.ConnectionString);
            await conn.OpenAsync();

            var list = new List<object>();
            using var cmd = new NpgsqlCommand(
                @"SELECT a.AttendanceID, a.StudentID, s.FirstName || ' ' || s.LastName, 
                         a.AttendanceDate, a.Status
                  FROM Attendance a JOIN Students s ON a.StudentID = s.StudentID
                  WHERE a.CourseID = @CID ORDER BY a.AttendanceDate DESC", conn);
            cmd.Parameters.AddWithValue("@CID", courseId);

            using var reader = await cmd.ExecuteReaderAsync();
            while (await reader.ReadAsync())
            {
                list.Add(new
                {
                    attendanceID = reader.GetInt32(0),
                    studentID = reader.GetInt32(1),
                    studentName = reader.GetString(2),
                    date = reader.GetDateTime(3).ToString("yyyy-MM-dd"),
                    status = reader.GetString(4)
                });
            }

            return Results.Json(list);
        });

        // ── POST /api/faculty/marks ──
        faculty.MapPost("/marks", async (ClaimsPrincipal user, HttpContext context) =>
        {
            var body = await context.Request.ReadFromJsonAsync<MarksRequest>();
            if (body == null) return Results.BadRequest(new { message = "Invalid request" });

            decimal marks = body.Marks;
            string grade = GpaService.CalculateGrade(marks);
            decimal gpa = GpaService.CalculateGpa(marks);

            using var conn = new NpgsqlConnection(DbConnectionFactory.ConnectionString);
            await conn.OpenAsync();

            using var cmd = new NpgsqlCommand(
                @"UPDATE Enrollments SET Marks = @Marks, Grade = @Grade, GPA = @GPA 
                  WHERE StudentID = @SID AND CourseID = @CID", conn);
            cmd.Parameters.AddWithValue("@Marks", marks);
            cmd.Parameters.AddWithValue("@Grade", grade);
            cmd.Parameters.AddWithValue("@GPA", gpa);
            cmd.Parameters.AddWithValue("@SID", body.StudentID);
            cmd.Parameters.AddWithValue("@CID", body.CourseID);

            int rows = await cmd.ExecuteNonQueryAsync();

            if (rows > 0)
            {
                // Audit log
                using var logCmd = new NpgsqlCommand(
                    "INSERT INTO AuditLogs (Actor, Action, Details) VALUES (@Actor, 'Upload Marks', @Details)", conn);
                logCmd.Parameters.AddWithValue("@Actor", user.Identity?.Name ?? "Faculty");
                logCmd.Parameters.AddWithValue("@Details",
                    $"Updated marks for Student {body.StudentID} in Course {body.CourseID}: {marks} ({grade}, GPA: {gpa})");
                await logCmd.ExecuteNonQueryAsync();

                return Results.Ok(new { message = "Marks uploaded successfully", grade, gpa });
            }

            return Results.NotFound(new { message = "Enrollment not found" });
        });

        // ── GET /api/faculty/performance/{courseId} ──
        faculty.MapGet("/performance/{courseId}", async (int courseId) =>
        {
            using var conn = new NpgsqlConnection(DbConnectionFactory.ConnectionString);
            await conn.OpenAsync();

            var students = new List<object>();
            using var cmd = new NpgsqlCommand(
                @"SELECT s.StudentID, s.FirstName || ' ' || s.LastName, e.Marks, e.Grade, e.GPA,
                         (SELECT COUNT(*) FROM Attendance a WHERE a.StudentID = s.StudentID AND a.CourseID = @CID) as totalClasses,
                         (SELECT COUNT(*) FROM Attendance a WHERE a.StudentID = s.StudentID AND a.CourseID = @CID AND a.Status = 'Present') as attended
                  FROM Enrollments e JOIN Students s ON e.StudentID = s.StudentID
                  WHERE e.CourseID = @CID ORDER BY e.Marks DESC NULLS LAST", conn);
            cmd.Parameters.AddWithValue("@CID", courseId);

            using var reader = await cmd.ExecuteReaderAsync();
            while (await reader.ReadAsync())
            {
                long total = reader.GetInt64(5);
                long attended = reader.GetInt64(6);
                students.Add(new
                {
                    studentID = reader.GetInt32(0),
                    name = reader.GetString(1),
                    marks = reader.IsDBNull(2) ? (decimal?)null : reader.GetDecimal(2),
                    grade = reader.IsDBNull(3) ? null : reader.GetString(3),
                    gpa = reader.IsDBNull(4) ? (decimal?)null : reader.GetDecimal(4),
                    attendanceRate = total > 0 ? Math.Round((double)attended / total * 100, 1) : 0
                });
            }

            // Class statistics
            using var statsCmd = new NpgsqlCommand(
                @"SELECT COALESCE(AVG(Marks), 0), COALESCE(MAX(Marks), 0), COALESCE(MIN(Marks), 0), 
                         COUNT(*) FILTER (WHERE Marks IS NOT NULL)
                  FROM Enrollments WHERE CourseID = @CID", conn);
            statsCmd.Parameters.AddWithValue("@CID", courseId);
            using var statsReader = await statsCmd.ExecuteReaderAsync();
            await statsReader.ReadAsync();

            return Results.Json(new
            {
                students,
                classStats = new
                {
                    averageMarks = Math.Round(statsReader.GetDecimal(0), 1),
                    highestMarks = statsReader.GetDecimal(1),
                    lowestMarks = statsReader.GetDecimal(2),
                    totalGraded = statsReader.GetInt64(3)
                }
            });
        });
    }

    // ── Request DTOs ──
    record AttendanceRequest(int StudentID, int CourseID, string Date, string Status);
    record BulkAttendanceRequest(List<AttendanceRequest> Records);
    record MarksRequest(int StudentID, int CourseID, decimal Marks);
}
