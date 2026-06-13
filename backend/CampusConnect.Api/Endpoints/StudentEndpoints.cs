using System.Security.Claims;
using CampusConnect.Api.Data;
using CampusConnect.Api.Services;
using Npgsql;

namespace CampusConnect.Api.Endpoints;

/// <summary>
/// Student API endpoints for dashboard, profile, courses, attendance, marks, and GPA.
/// </summary>
public static class StudentEndpoints
{
    public static void Map(WebApplication app)
    {
        var student = app.MapGroup("/api/student").RequireAuthorization("StudentOnly");

        // ── GET /api/student/dashboard ──
        student.MapGet("/dashboard", async (ClaimsPrincipal user) =>
        {
            int studentId = GetStudentId(user);
            if (studentId <= 0) return Results.BadRequest(new { message = "Invalid student reference" });

            using var conn = new NpgsqlConnection(DbConnectionFactory.ConnectionString);
            await conn.OpenAsync();

            // GPA
            using var gpaCmd = new NpgsqlCommand(
                "SELECT COALESCE(AVG(GPA), 0) FROM Enrollments WHERE StudentID = @ID AND GPA IS NOT NULL", conn);
            gpaCmd.Parameters.AddWithValue("@ID", studentId);
            decimal avgGpa = Convert.ToDecimal(await gpaCmd.ExecuteScalarAsync());

            // Total courses
            using var courseCmd = new NpgsqlCommand(
                "SELECT COUNT(*) FROM Enrollments WHERE StudentID = @ID", conn);
            courseCmd.Parameters.AddWithValue("@ID", studentId);
            long courseCount = Convert.ToInt64(await courseCmd.ExecuteScalarAsync());

            // Credits completed
            using var creditsCmd = new NpgsqlCommand(
                @"SELECT COALESCE(SUM(c.Credits), 0) FROM Enrollments e 
                  JOIN Courses c ON e.CourseID = c.CourseID 
                  WHERE e.StudentID = @ID AND e.Marks IS NOT NULL", conn);
            creditsCmd.Parameters.AddWithValue("@ID", studentId);
            long creditsCompleted = Convert.ToInt64(await creditsCmd.ExecuteScalarAsync());

            // Attendance rate
            using var totalCmd = new NpgsqlCommand("SELECT COUNT(*) FROM Attendance WHERE StudentID = @ID", conn);
            totalCmd.Parameters.AddWithValue("@ID", studentId);
            long totalLectures = Convert.ToInt64(await totalCmd.ExecuteScalarAsync());

            double attendanceRate = 0;
            if (totalLectures > 0)
            {
                using var presentCmd = new NpgsqlCommand(
                    "SELECT COUNT(*) FROM Attendance WHERE StudentID = @ID AND Status = 'Present'", conn);
                presentCmd.Parameters.AddWithValue("@ID", studentId);
                long attended = Convert.ToInt64(await presentCmd.ExecuteScalarAsync());
                attendanceRate = Math.Round((double)attended / totalLectures * 100, 1);
            }

            // Recent announcements count
            using var annCmd = new NpgsqlCommand(
                "SELECT COUNT(*) FROM Announcements WHERE RoleVisibility IN ('All', 'Student') AND CreatedDate > CURRENT_TIMESTAMP - INTERVAL '30 days'", conn);
            long recentAnnouncements = Convert.ToInt64(await annCmd.ExecuteScalarAsync());

            return Results.Json(new
            {
                gpa = Math.Round(avgGpa, 2),
                courseCount,
                creditsCompleted,
                attendanceRate,
                totalLectures,
                recentAnnouncements
            });
        });

        // ── GET /api/student/profile ──
        student.MapGet("/profile", async (ClaimsPrincipal user) =>
        {
            int studentId = GetStudentId(user);
            if (studentId <= 0) return Results.BadRequest(new { message = "Invalid student reference" });

            using var conn = new NpgsqlConnection(DbConnectionFactory.ConnectionString);
            await conn.OpenAsync();

            using var cmd = new NpgsqlCommand(
                @"SELECT s.StudentID, s.FirstName, s.LastName, s.Email, s.PhoneNumber, s.DateOfBirth,
                         s.DepartmentID, d.DepartmentName
                  FROM Students s LEFT JOIN Departments d ON s.DepartmentID = d.DepartmentID
                  WHERE s.StudentID = @ID", conn);
            cmd.Parameters.AddWithValue("@ID", studentId);

            using var reader = await cmd.ExecuteReaderAsync();
            if (await reader.ReadAsync())
            {
                return Results.Json(new
                {
                    studentID = reader.GetInt32(0),
                    firstName = reader.GetString(1),
                    lastName = reader.GetString(2),
                    email = reader.IsDBNull(3) ? null : reader.GetString(3),
                    phoneNumber = reader.IsDBNull(4) ? null : reader.GetString(4),
                    dateOfBirth = reader.IsDBNull(5) ? null : reader.GetDateTime(5).ToString("yyyy-MM-dd"),
                    departmentID = reader.IsDBNull(6) ? (int?)null : reader.GetInt32(6),
                    departmentName = reader.IsDBNull(7) ? null : reader.GetString(7)
                });
            }

            return Results.NotFound(new { message = "Student not found" });
        });

        // ── GET /api/student/courses ──
        student.MapGet("/courses", async (ClaimsPrincipal user) =>
        {
            int studentId = GetStudentId(user);
            if (studentId <= 0) return Results.BadRequest(new { message = "Invalid student reference" });

            using var conn = new NpgsqlConnection(DbConnectionFactory.ConnectionString);
            await conn.OpenAsync();

            var list = new List<object>();
            using var cmd = new NpgsqlCommand(
                @"SELECT c.CourseID, c.CourseName, c.Credits, COALESCE(d.DepartmentName, 'N/A'),
                         COALESCE(f.FacultyName, 'TBA'), e.Marks, e.Grade, e.GPA
                  FROM Enrollments e
                  JOIN Courses c ON e.CourseID = c.CourseID
                  LEFT JOIN Departments d ON c.DepartmentID = d.DepartmentID
                  LEFT JOIN Faculty f ON c.FacultyID = f.FacultyID
                  WHERE e.StudentID = @ID ORDER BY c.CourseName", conn);
            cmd.Parameters.AddWithValue("@ID", studentId);

            using var reader = await cmd.ExecuteReaderAsync();
            while (await reader.ReadAsync())
            {
                list.Add(new
                {
                    courseID = reader.GetInt32(0),
                    courseName = reader.GetString(1),
                    credits = reader.GetInt32(2),
                    departmentName = reader.GetString(3),
                    facultyName = reader.GetString(4),
                    marks = reader.IsDBNull(5) ? (decimal?)null : reader.GetDecimal(5),
                    grade = reader.IsDBNull(6) ? null : reader.GetString(6),
                    gpa = reader.IsDBNull(7) ? (decimal?)null : reader.GetDecimal(7)
                });
            }

            return Results.Json(list);
        });

        // ── GET /api/student/attendance ──
        student.MapGet("/attendance", async (ClaimsPrincipal user) =>
        {
            int studentId = GetStudentId(user);
            if (studentId <= 0) return Results.BadRequest(new { message = "Invalid student reference" });

            using var conn = new NpgsqlConnection(DbConnectionFactory.ConnectionString);
            await conn.OpenAsync();

            // Per-course attendance summary
            var courseSummary = new List<object>();
            using (var cmd = new NpgsqlCommand(
                @"SELECT c.CourseID, c.CourseName,
                         COUNT(*) as total,
                         SUM(CASE WHEN a.Status = 'Present' THEN 1 ELSE 0 END) as present
                  FROM Attendance a JOIN Courses c ON a.CourseID = c.CourseID
                  WHERE a.StudentID = @ID
                  GROUP BY c.CourseID, c.CourseName", conn))
            {
                cmd.Parameters.AddWithValue("@ID", studentId);
                using var reader = await cmd.ExecuteReaderAsync();
                while (await reader.ReadAsync())
                {
                    long total = reader.GetInt64(2);
                    long present = reader.GetInt64(3);
                    courseSummary.Add(new
                    {
                        courseID = reader.GetInt32(0),
                        courseName = reader.GetString(1),
                        totalClasses = total,
                        attended = present,
                        percentage = total > 0 ? Math.Round((double)present / total * 100, 1) : 0
                    });
                }
            }

            // Detailed records
            var records = new List<object>();
            using (var cmd = new NpgsqlCommand(
                @"SELECT a.AttendanceID, c.CourseName, a.AttendanceDate, a.Status
                  FROM Attendance a JOIN Courses c ON a.CourseID = c.CourseID
                  WHERE a.StudentID = @ID ORDER BY a.AttendanceDate DESC LIMIT 100", conn))
            {
                cmd.Parameters.AddWithValue("@ID", studentId);
                using var reader = await cmd.ExecuteReaderAsync();
                while (await reader.ReadAsync())
                {
                    records.Add(new
                    {
                        attendanceID = reader.GetInt32(0),
                        courseName = reader.GetString(1),
                        date = reader.GetDateTime(2).ToString("yyyy-MM-dd"),
                        status = reader.GetString(3)
                    });
                }
            }

            // Overall attendance
            long overallTotal = courseSummary.Sum(c => (long)((dynamic)c).totalClasses);
            long overallPresent = courseSummary.Sum(c => (long)((dynamic)c).attended);
            double overallRate = overallTotal > 0 ? Math.Round((double)overallPresent / overallTotal * 100, 1) : 0;

            return Results.Json(new
            {
                overallPercentage = overallRate,
                totalClasses = overallTotal,
                totalPresent = overallPresent,
                courseSummary,
                recentRecords = records
            });
        });

        // ── GET /api/student/marks ──
        student.MapGet("/marks", async (ClaimsPrincipal user) =>
        {
            int studentId = GetStudentId(user);
            if (studentId <= 0) return Results.BadRequest(new { message = "Invalid student reference" });

            using var conn = new NpgsqlConnection(DbConnectionFactory.ConnectionString);
            await conn.OpenAsync();

            var list = new List<object>();
            using var cmd = new NpgsqlCommand(
                @"SELECT c.CourseID, c.CourseName, c.Credits, e.Marks, e.Grade, e.GPA
                  FROM Enrollments e JOIN Courses c ON e.CourseID = c.CourseID
                  WHERE e.StudentID = @ID ORDER BY c.CourseName", conn);
            cmd.Parameters.AddWithValue("@ID", studentId);

            using var reader = await cmd.ExecuteReaderAsync();
            while (await reader.ReadAsync())
            {
                list.Add(new
                {
                    courseID = reader.GetInt32(0),
                    courseName = reader.GetString(1),
                    credits = reader.GetInt32(2),
                    marks = reader.IsDBNull(3) ? (decimal?)null : reader.GetDecimal(3),
                    grade = reader.IsDBNull(4) ? "Pending" : reader.GetString(4),
                    gpa = reader.IsDBNull(5) ? (decimal?)null : reader.GetDecimal(5)
                });
            }

            return Results.Json(list);
        });

        // ── GET /api/student/gpa ──
        student.MapGet("/gpa", async (ClaimsPrincipal user) =>
        {
            int studentId = GetStudentId(user);
            if (studentId <= 0) return Results.BadRequest(new { message = "Invalid student reference" });

            using var conn = new NpgsqlConnection(DbConnectionFactory.ConnectionString);
            await conn.OpenAsync();

            var courseGpas = new List<(decimal gpa, int credits)>();
            using var cmd = new NpgsqlCommand(
                @"SELECT c.Credits, e.GPA FROM Enrollments e 
                  JOIN Courses c ON e.CourseID = c.CourseID
                  WHERE e.StudentID = @ID AND e.GPA IS NOT NULL", conn);
            cmd.Parameters.AddWithValue("@ID", studentId);

            using var reader = await cmd.ExecuteReaderAsync();
            while (await reader.ReadAsync())
            {
                courseGpas.Add((reader.GetDecimal(1), reader.GetInt32(0)));
            }

            decimal cgpa = GpaService.CalculateCGPA(courseGpas);
            int totalCredits = courseGpas.Sum(c => c.credits);
            int totalCourses = courseGpas.Count;

            return Results.Json(new
            {
                cgpa,
                totalCredits,
                totalCourses,
                courseBreakdown = courseGpas.Select(c => new { c.gpa, c.credits })
            });
        });

        // ── GET /api/student/progress ──
        student.MapGet("/progress", async (ClaimsPrincipal user) =>
        {
            int studentId = GetStudentId(user);
            if (studentId <= 0) return Results.BadRequest(new { message = "Invalid student reference" });

            using var conn = new NpgsqlConnection(DbConnectionFactory.ConnectionString);
            await conn.OpenAsync();

            // Course-wise performance
            var courses = new List<object>();
            using (var cmd = new NpgsqlCommand(
                @"SELECT c.CourseName, e.Marks, e.GPA, c.Credits
                  FROM Enrollments e JOIN Courses c ON e.CourseID = c.CourseID
                  WHERE e.StudentID = @ID AND e.Marks IS NOT NULL", conn))
            {
                cmd.Parameters.AddWithValue("@ID", studentId);
                using var reader = await cmd.ExecuteReaderAsync();
                while (await reader.ReadAsync())
                {
                    courses.Add(new
                    {
                        course = reader.GetString(0),
                        marks = reader.GetDecimal(1),
                        gpa = reader.GetDecimal(2),
                        credits = reader.GetInt32(3)
                    });
                }
            }

            return Results.Json(new { courses });
        });
    }

    private static int GetStudentId(ClaimsPrincipal user)
    {
        var refIdStr = user.FindFirst("RefID")?.Value;
        return string.IsNullOrEmpty(refIdStr) ? 0 : int.Parse(refIdStr);
    }
}
