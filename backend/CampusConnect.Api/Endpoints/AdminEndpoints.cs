using System.Security.Claims;
using CampusConnect.Api.Data;
using CampusConnect.Api.Services;
using Npgsql;

namespace CampusConnect.Api.Endpoints;

/// <summary>
/// Admin API endpoints for dashboard, CRUD operations, analytics, and audit logs.
/// </summary>
public static class AdminEndpoints
{
    public static void Map(WebApplication app)
    {
        var admin = app.MapGroup("/api/admin").RequireAuthorization("AdminOnly");

        // ── GET /api/admin/dashboard ──
        admin.MapGet("/dashboard", async () =>
        {
            using var conn = new NpgsqlConnection(DbConnectionFactory.ConnectionString);
            await conn.OpenAsync();

            long studentCount = await GetScalar(conn, "SELECT COUNT(*) FROM Students");
            long facultyCount = await GetScalar(conn, "SELECT COUNT(*) FROM Faculty");
            long departmentCount = await GetScalar(conn, "SELECT COUNT(*) FROM Departments");
            long courseCount = await GetScalar(conn, "SELECT COUNT(*) FROM Courses");
            long enrollmentCount = await GetScalar(conn, "SELECT COUNT(*) FROM Enrollments");

            // Attendance stats
            long totalAttendance = await GetScalar(conn, "SELECT COUNT(*) FROM Attendance");
            long presentCount = await GetScalar(conn, "SELECT COUNT(*) FROM Attendance WHERE Status = 'Present'");
            double attendanceRate = totalAttendance > 0 ? Math.Round((double)presentCount / totalAttendance * 100, 1) : 0;

            // Average GPA
            using var gpaCmd = new NpgsqlCommand("SELECT COALESCE(AVG(GPA), 0) FROM Enrollments WHERE GPA IS NOT NULL", conn);
            decimal avgGpa = Convert.ToDecimal(await gpaCmd.ExecuteScalarAsync());

            // Recent users count
            long recentUsers = await GetScalar(conn, "SELECT COUNT(*) FROM Users");

            return Results.Json(new
            {
                studentCount,
                facultyCount,
                departmentCount,
                courseCount,
                enrollmentCount,
                attendanceRate,
                averageGpa = Math.Round(avgGpa, 2),
                totalUsers = recentUsers
            });
        });

        // ── GET /api/admin/analytics ──
        admin.MapGet("/analytics", async () =>
        {
            using var conn = new NpgsqlConnection(DbConnectionFactory.ConnectionString);
            await conn.OpenAsync();

            // Department-wise student count
            var deptStudents = new List<object>();
            using (var cmd = new NpgsqlCommand(
                @"SELECT d.DepartmentName, COUNT(s.StudentID) as cnt 
                  FROM Departments d LEFT JOIN Students s ON d.DepartmentID = s.DepartmentID 
                  GROUP BY d.DepartmentName ORDER BY cnt DESC", conn))
            {
                using var reader = await cmd.ExecuteReaderAsync();
                while (await reader.ReadAsync())
                    deptStudents.Add(new { department = reader.GetString(0), count = reader.GetInt64(1) });
            }

            // GPA distribution
            var gpaDistribution = new List<object>();
            using (var cmd = new NpgsqlCommand(
                @"SELECT 
                    CASE 
                        WHEN GPA >= 3.5 THEN 'Excellent (3.5-4.0)'
                        WHEN GPA >= 3.0 THEN 'Good (3.0-3.5)'
                        WHEN GPA >= 2.5 THEN 'Average (2.5-3.0)'
                        WHEN GPA >= 2.0 THEN 'Below Average (2.0-2.5)'
                        ELSE 'Poor (0-2.0)'
                    END as range,
                    COUNT(*) as count
                  FROM Enrollments WHERE GPA IS NOT NULL
                  GROUP BY range ORDER BY range", conn))
            {
                using var reader = await cmd.ExecuteReaderAsync();
                while (await reader.ReadAsync())
                    gpaDistribution.Add(new { range = reader.GetString(0), count = reader.GetInt64(1) });
            }

            // Top performing students
            var topStudents = new List<object>();
            using (var cmd = new NpgsqlCommand(
                @"SELECT s.StudentID, s.FirstName || ' ' || s.LastName as name, 
                         d.DepartmentName, ROUND(AVG(e.GPA), 2) as avgGpa
                  FROM Students s 
                  JOIN Enrollments e ON s.StudentID = e.StudentID
                  LEFT JOIN Departments d ON s.DepartmentID = d.DepartmentID
                  WHERE e.GPA IS NOT NULL
                  GROUP BY s.StudentID, s.FirstName, s.LastName, d.DepartmentName
                  ORDER BY avgGpa DESC LIMIT 10", conn))
            {
                using var reader = await cmd.ExecuteReaderAsync();
                while (await reader.ReadAsync())
                    topStudents.Add(new
                    {
                        studentId = reader.GetInt32(0),
                        name = reader.GetString(1),
                        department = reader.IsDBNull(2) ? "N/A" : reader.GetString(2),
                        gpa = reader.GetDecimal(3)
                    });
            }

            // Attendance by course
            var attendanceByCourse = new List<object>();
            using (var cmd = new NpgsqlCommand(
                @"SELECT c.CourseName, 
                         COUNT(*) as total,
                         SUM(CASE WHEN a.Status = 'Present' THEN 1 ELSE 0 END) as present
                  FROM Attendance a JOIN Courses c ON a.CourseID = c.CourseID
                  GROUP BY c.CourseName", conn))
            {
                using var reader = await cmd.ExecuteReaderAsync();
                while (await reader.ReadAsync())
                {
                    long total = reader.GetInt64(1);
                    long present = reader.GetInt64(2);
                    attendanceByCourse.Add(new
                    {
                        course = reader.GetString(0),
                        total,
                        present,
                        rate = total > 0 ? Math.Round((double)present / total * 100, 1) : 0
                    });
                }
            }

            // Department performance (avg GPA per dept)
            var deptPerformance = new List<object>();
            using (var cmd = new NpgsqlCommand(
                @"SELECT d.DepartmentName, ROUND(AVG(e.GPA), 2) as avgGpa, COUNT(DISTINCT s.StudentID) as studentCount
                  FROM Departments d
                  JOIN Students s ON d.DepartmentID = s.DepartmentID
                  JOIN Enrollments e ON s.StudentID = e.StudentID
                  WHERE e.GPA IS NOT NULL
                  GROUP BY d.DepartmentName", conn))
            {
                using var reader = await cmd.ExecuteReaderAsync();
                while (await reader.ReadAsync())
                    deptPerformance.Add(new
                    {
                        department = reader.GetString(0),
                        avgGpa = reader.GetDecimal(1),
                        studentCount = reader.GetInt64(2)
                    });
            }

            return Results.Json(new
            {
                departmentStudents = deptStudents,
                gpaDistribution,
                topStudents,
                attendanceByCourse,
                departmentPerformance = deptPerformance
            });
        });

        // ── STUDENTS CRUD ──
        admin.MapGet("/students", async () =>
        {
            using var conn = new NpgsqlConnection(DbConnectionFactory.ConnectionString);
            await conn.OpenAsync();

            var list = new List<object>();
            using var cmd = new NpgsqlCommand(
                @"SELECT s.StudentID, s.FirstName, s.LastName, s.Email, s.PhoneNumber, s.DateOfBirth,
                         s.DepartmentID, COALESCE(d.DepartmentName, 'N/A')
                  FROM Students s LEFT JOIN Departments d ON s.DepartmentID = d.DepartmentID
                  ORDER BY s.StudentID", conn);

            using var reader = await cmd.ExecuteReaderAsync();
            while (await reader.ReadAsync())
            {
                list.Add(new
                {
                    studentID = reader.GetInt32(0),
                    firstName = reader.GetString(1),
                    lastName = reader.GetString(2),
                    email = reader.IsDBNull(3) ? null : reader.GetString(3),
                    phoneNumber = reader.IsDBNull(4) ? null : reader.GetString(4),
                    dateOfBirth = reader.IsDBNull(5) ? null : reader.GetDateTime(5).ToString("yyyy-MM-dd"),
                    departmentID = reader.IsDBNull(6) ? (int?)null : reader.GetInt32(6),
                    departmentName = reader.GetString(7)
                });
            }

            return Results.Json(list);
        });

        admin.MapPost("/students", async (HttpContext context) =>
        {
            var body = await context.Request.ReadFromJsonAsync<StudentRequest>();
            if (body == null) return Results.BadRequest(new { message = "Invalid request" });

            using var conn = new NpgsqlConnection(DbConnectionFactory.ConnectionString);
            await conn.OpenAsync();

            using var cmd = new NpgsqlCommand(
                @"INSERT INTO Students (FirstName, LastName, Email, PhoneNumber, DateOfBirth, DepartmentID) 
                  VALUES (@FirstName, @LastName, @Email, @Phone, @DOB::DATE, @DeptID) RETURNING StudentID", conn);
            cmd.Parameters.AddWithValue("@FirstName", body.FirstName);
            cmd.Parameters.AddWithValue("@LastName", body.LastName);
            cmd.Parameters.AddWithValue("@Email", (object?)body.Email ?? DBNull.Value);
            cmd.Parameters.AddWithValue("@Phone", (object?)body.PhoneNumber ?? DBNull.Value);
            cmd.Parameters.AddWithValue("@DOB", (object?)body.DateOfBirth ?? DBNull.Value);
            cmd.Parameters.AddWithValue("@DeptID", (object?)body.DepartmentID ?? DBNull.Value);

            int id = Convert.ToInt32(await cmd.ExecuteScalarAsync());
            return Results.Ok(new { message = "Student created", studentID = id });
        });

        admin.MapPut("/students/{id}", async (int id, HttpContext context) =>
        {
            var body = await context.Request.ReadFromJsonAsync<StudentRequest>();
            if (body == null) return Results.BadRequest(new { message = "Invalid request" });

            using var conn = new NpgsqlConnection(DbConnectionFactory.ConnectionString);
            await conn.OpenAsync();

            using var cmd = new NpgsqlCommand(
                @"UPDATE Students SET FirstName=@FirstName, LastName=@LastName, Email=@Email, 
                  PhoneNumber=@Phone, DateOfBirth=@DOB::DATE, DepartmentID=@DeptID WHERE StudentID=@ID", conn);
            cmd.Parameters.AddWithValue("@ID", id);
            cmd.Parameters.AddWithValue("@FirstName", body.FirstName);
            cmd.Parameters.AddWithValue("@LastName", body.LastName);
            cmd.Parameters.AddWithValue("@Email", (object?)body.Email ?? DBNull.Value);
            cmd.Parameters.AddWithValue("@Phone", (object?)body.PhoneNumber ?? DBNull.Value);
            cmd.Parameters.AddWithValue("@DOB", (object?)body.DateOfBirth ?? DBNull.Value);
            cmd.Parameters.AddWithValue("@DeptID", (object?)body.DepartmentID ?? DBNull.Value);

            int rows = await cmd.ExecuteNonQueryAsync();
            return rows > 0 ? Results.Ok(new { message = "Student updated" }) : Results.NotFound(new { message = "Student not found" });
        });

        admin.MapDelete("/students/{id}", async (int id) =>
        {
            using var conn = new NpgsqlConnection(DbConnectionFactory.ConnectionString);
            await conn.OpenAsync();

            using var cmd = new NpgsqlCommand("DELETE FROM Students WHERE StudentID = @ID", conn);
            cmd.Parameters.AddWithValue("@ID", id);
            int rows = await cmd.ExecuteNonQueryAsync();
            return rows > 0 ? Results.Ok(new { message = "Student deleted" }) : Results.NotFound(new { message = "Student not found" });
        });

        // ── FACULTY CRUD ──
        admin.MapGet("/faculty", async () =>
        {
            using var conn = new NpgsqlConnection(DbConnectionFactory.ConnectionString);
            await conn.OpenAsync();

            var list = new List<object>();
            using var cmd = new NpgsqlCommand(
                @"SELECT f.FacultyID, f.FacultyName, f.Email, f.DepartmentID, COALESCE(d.DepartmentName, 'N/A')
                  FROM Faculty f LEFT JOIN Departments d ON f.DepartmentID = d.DepartmentID ORDER BY f.FacultyID", conn);

            using var reader = await cmd.ExecuteReaderAsync();
            while (await reader.ReadAsync())
            {
                list.Add(new
                {
                    facultyID = reader.GetInt32(0),
                    facultyName = reader.GetString(1),
                    email = reader.IsDBNull(2) ? null : reader.GetString(2),
                    departmentID = reader.IsDBNull(3) ? (int?)null : reader.GetInt32(3),
                    departmentName = reader.GetString(4)
                });
            }

            return Results.Json(list);
        });

        admin.MapPost("/faculty", async (HttpContext context) =>
        {
            var body = await context.Request.ReadFromJsonAsync<FacultyRequest>();
            if (body == null) return Results.BadRequest(new { message = "Invalid request" });

            using var conn = new NpgsqlConnection(DbConnectionFactory.ConnectionString);
            await conn.OpenAsync();

            using var cmd = new NpgsqlCommand(
                "INSERT INTO Faculty (FacultyName, Email, DepartmentID) VALUES (@Name, @Email, @DeptID) RETURNING FacultyID", conn);
            cmd.Parameters.AddWithValue("@Name", body.FacultyName);
            cmd.Parameters.AddWithValue("@Email", (object?)body.Email ?? DBNull.Value);
            cmd.Parameters.AddWithValue("@DeptID", (object?)body.DepartmentID ?? DBNull.Value);

            int id = Convert.ToInt32(await cmd.ExecuteScalarAsync());
            return Results.Ok(new { message = "Faculty created", facultyID = id });
        });

        admin.MapPut("/faculty/{id}", async (int id, HttpContext context) =>
        {
            var body = await context.Request.ReadFromJsonAsync<FacultyRequest>();
            if (body == null) return Results.BadRequest(new { message = "Invalid request" });

            using var conn = new NpgsqlConnection(DbConnectionFactory.ConnectionString);
            await conn.OpenAsync();

            using var cmd = new NpgsqlCommand(
                "UPDATE Faculty SET FacultyName=@Name, Email=@Email, DepartmentID=@DeptID WHERE FacultyID=@ID", conn);
            cmd.Parameters.AddWithValue("@ID", id);
            cmd.Parameters.AddWithValue("@Name", body.FacultyName);
            cmd.Parameters.AddWithValue("@Email", (object?)body.Email ?? DBNull.Value);
            cmd.Parameters.AddWithValue("@DeptID", (object?)body.DepartmentID ?? DBNull.Value);

            int rows = await cmd.ExecuteNonQueryAsync();
            return rows > 0 ? Results.Ok(new { message = "Faculty updated" }) : Results.NotFound(new { message = "Faculty not found" });
        });

        admin.MapDelete("/faculty/{id}", async (int id) =>
        {
            using var conn = new NpgsqlConnection(DbConnectionFactory.ConnectionString);
            await conn.OpenAsync();

            using var cmd = new NpgsqlCommand("DELETE FROM Faculty WHERE FacultyID = @ID", conn);
            cmd.Parameters.AddWithValue("@ID", id);
            int rows = await cmd.ExecuteNonQueryAsync();
            return rows > 0 ? Results.Ok(new { message = "Faculty deleted" }) : Results.NotFound(new { message = "Faculty not found" });
        });

        // ── DEPARTMENTS CRUD ──
        admin.MapGet("/departments", async () =>
        {
            using var conn = new NpgsqlConnection(DbConnectionFactory.ConnectionString);
            await conn.OpenAsync();

            var list = new List<object>();
            using var cmd = new NpgsqlCommand(
                @"SELECT d.DepartmentID, d.DepartmentName,
                         (SELECT COUNT(*) FROM Students s WHERE s.DepartmentID = d.DepartmentID) as studentCount,
                         (SELECT COUNT(*) FROM Faculty f WHERE f.DepartmentID = d.DepartmentID) as facultyCount,
                         (SELECT COUNT(*) FROM Courses c WHERE c.DepartmentID = d.DepartmentID) as courseCount
                  FROM Departments d ORDER BY d.DepartmentID", conn);

            using var reader = await cmd.ExecuteReaderAsync();
            while (await reader.ReadAsync())
            {
                list.Add(new
                {
                    departmentID = reader.GetInt32(0),
                    departmentName = reader.GetString(1),
                    studentCount = reader.GetInt64(2),
                    facultyCount = reader.GetInt64(3),
                    courseCount = reader.GetInt64(4)
                });
            }

            return Results.Json(list);
        });

        admin.MapPost("/departments", async (HttpContext context) =>
        {
            var body = await context.Request.ReadFromJsonAsync<DepartmentRequest>();
            if (body == null || string.IsNullOrWhiteSpace(body.DepartmentName))
                return Results.BadRequest(new { message = "Department name is required" });

            using var conn = new NpgsqlConnection(DbConnectionFactory.ConnectionString);
            await conn.OpenAsync();

            using var cmd = new NpgsqlCommand(
                "INSERT INTO Departments (DepartmentName) VALUES (@Name) RETURNING DepartmentID", conn);
            cmd.Parameters.AddWithValue("@Name", body.DepartmentName);

            int id = Convert.ToInt32(await cmd.ExecuteScalarAsync());
            return Results.Ok(new { message = "Department created", departmentID = id });
        });

        admin.MapPut("/departments/{id}", async (int id, HttpContext context) =>
        {
            var body = await context.Request.ReadFromJsonAsync<DepartmentRequest>();
            if (body == null) return Results.BadRequest(new { message = "Invalid request" });

            using var conn = new NpgsqlConnection(DbConnectionFactory.ConnectionString);
            await conn.OpenAsync();

            using var cmd = new NpgsqlCommand("UPDATE Departments SET DepartmentName=@Name WHERE DepartmentID=@ID", conn);
            cmd.Parameters.AddWithValue("@ID", id);
            cmd.Parameters.AddWithValue("@Name", body.DepartmentName);

            int rows = await cmd.ExecuteNonQueryAsync();
            return rows > 0 ? Results.Ok(new { message = "Department updated" }) : Results.NotFound(new { message = "Department not found" });
        });

        admin.MapDelete("/departments/{id}", async (int id) =>
        {
            using var conn = new NpgsqlConnection(DbConnectionFactory.ConnectionString);
            await conn.OpenAsync();

            using var cmd = new NpgsqlCommand("DELETE FROM Departments WHERE DepartmentID = @ID", conn);
            cmd.Parameters.AddWithValue("@ID", id);
            int rows = await cmd.ExecuteNonQueryAsync();
            return rows > 0 ? Results.Ok(new { message = "Department deleted" }) : Results.NotFound(new { message = "Department not found" });
        });

        // ── COURSES CRUD ──
        admin.MapGet("/courses", async () =>
        {
            using var conn = new NpgsqlConnection(DbConnectionFactory.ConnectionString);
            await conn.OpenAsync();

            var list = new List<object>();
            using var cmd = new NpgsqlCommand(
                @"SELECT c.CourseID, c.CourseName, c.Credits, c.DepartmentID, 
                         COALESCE(d.DepartmentName, 'N/A'), c.FacultyID, COALESCE(f.FacultyName, 'Unassigned'),
                         (SELECT COUNT(*) FROM Enrollments e WHERE e.CourseID = c.CourseID) as enrolled
                  FROM Courses c 
                  LEFT JOIN Departments d ON c.DepartmentID = d.DepartmentID
                  LEFT JOIN Faculty f ON c.FacultyID = f.FacultyID
                  ORDER BY c.CourseID", conn);

            using var reader = await cmd.ExecuteReaderAsync();
            while (await reader.ReadAsync())
            {
                list.Add(new
                {
                    courseID = reader.GetInt32(0),
                    courseName = reader.GetString(1),
                    credits = reader.GetInt32(2),
                    departmentID = reader.IsDBNull(3) ? (int?)null : reader.GetInt32(3),
                    departmentName = reader.GetString(4),
                    facultyID = reader.IsDBNull(5) ? (int?)null : reader.GetInt32(5),
                    facultyName = reader.GetString(6),
                    enrolledCount = reader.GetInt64(7)
                });
            }

            return Results.Json(list);
        });

        admin.MapPost("/courses", async (HttpContext context) =>
        {
            var body = await context.Request.ReadFromJsonAsync<CourseRequest>();
            if (body == null) return Results.BadRequest(new { message = "Invalid request" });

            using var conn = new NpgsqlConnection(DbConnectionFactory.ConnectionString);
            await conn.OpenAsync();

            using var cmd = new NpgsqlCommand(
                "INSERT INTO Courses (CourseName, Credits, DepartmentID, FacultyID) VALUES (@Name, @Credits, @DeptID, @FacID) RETURNING CourseID",
                conn);
            cmd.Parameters.AddWithValue("@Name", body.CourseName);
            cmd.Parameters.AddWithValue("@Credits", body.Credits);
            cmd.Parameters.AddWithValue("@DeptID", (object?)body.DepartmentID ?? DBNull.Value);
            cmd.Parameters.AddWithValue("@FacID", (object?)body.FacultyID ?? DBNull.Value);

            int id = Convert.ToInt32(await cmd.ExecuteScalarAsync());
            return Results.Ok(new { message = "Course created", courseID = id });
        });

        admin.MapPut("/courses/{id}", async (int id, HttpContext context) =>
        {
            var body = await context.Request.ReadFromJsonAsync<CourseRequest>();
            if (body == null) return Results.BadRequest(new { message = "Invalid request" });

            using var conn = new NpgsqlConnection(DbConnectionFactory.ConnectionString);
            await conn.OpenAsync();

            using var cmd = new NpgsqlCommand(
                "UPDATE Courses SET CourseName=@Name, Credits=@Credits, DepartmentID=@DeptID, FacultyID=@FacID WHERE CourseID=@ID",
                conn);
            cmd.Parameters.AddWithValue("@ID", id);
            cmd.Parameters.AddWithValue("@Name", body.CourseName);
            cmd.Parameters.AddWithValue("@Credits", body.Credits);
            cmd.Parameters.AddWithValue("@DeptID", (object?)body.DepartmentID ?? DBNull.Value);
            cmd.Parameters.AddWithValue("@FacID", (object?)body.FacultyID ?? DBNull.Value);

            int rows = await cmd.ExecuteNonQueryAsync();
            return rows > 0 ? Results.Ok(new { message = "Course updated" }) : Results.NotFound(new { message = "Course not found" });
        });

        admin.MapDelete("/courses/{id}", async (int id) =>
        {
            using var conn = new NpgsqlConnection(DbConnectionFactory.ConnectionString);
            await conn.OpenAsync();

            using var cmd = new NpgsqlCommand("DELETE FROM Courses WHERE CourseID = @ID", conn);
            cmd.Parameters.AddWithValue("@ID", id);
            int rows = await cmd.ExecuteNonQueryAsync();
            return rows > 0 ? Results.Ok(new { message = "Course deleted" }) : Results.NotFound(new { message = "Course not found" });
        });

        // ── ENROLLMENTS CRUD ──
        admin.MapGet("/enrollments", async () =>
        {
            using var conn = new NpgsqlConnection(DbConnectionFactory.ConnectionString);
            await conn.OpenAsync();

            var list = new List<object>();
            using var cmd = new NpgsqlCommand(
                @"SELECT e.EnrollmentID, e.StudentID, s.FirstName || ' ' || s.LastName, 
                         e.CourseID, c.CourseName, e.Marks, e.Grade, e.GPA
                  FROM Enrollments e
                  JOIN Students s ON e.StudentID = s.StudentID
                  JOIN Courses c ON e.CourseID = c.CourseID
                  ORDER BY e.EnrollmentID", conn);

            using var reader = await cmd.ExecuteReaderAsync();
            while (await reader.ReadAsync())
            {
                list.Add(new
                {
                    enrollmentID = reader.GetInt32(0),
                    studentID = reader.GetInt32(1),
                    studentName = reader.GetString(2),
                    courseID = reader.GetInt32(3),
                    courseName = reader.GetString(4),
                    marks = reader.IsDBNull(5) ? (decimal?)null : reader.GetDecimal(5),
                    grade = reader.IsDBNull(6) ? null : reader.GetString(6),
                    gpa = reader.IsDBNull(7) ? (decimal?)null : reader.GetDecimal(7)
                });
            }

            return Results.Json(list);
        });

        admin.MapPost("/enrollments", async (HttpContext context) =>
        {
            var body = await context.Request.ReadFromJsonAsync<EnrollmentRequest>();
            if (body == null) return Results.BadRequest(new { message = "Invalid request" });

            using var conn = new NpgsqlConnection(DbConnectionFactory.ConnectionString);
            await conn.OpenAsync();

            using var cmd = new NpgsqlCommand(
                "INSERT INTO Enrollments (StudentID, CourseID) VALUES (@SID, @CID) RETURNING EnrollmentID", conn);
            cmd.Parameters.AddWithValue("@SID", body.StudentID);
            cmd.Parameters.AddWithValue("@CID", body.CourseID);

            try
            {
                int id = Convert.ToInt32(await cmd.ExecuteScalarAsync());
                return Results.Ok(new { message = "Enrollment created", enrollmentID = id });
            }
            catch (PostgresException ex) when (ex.SqlState == "23505")
            {
                return Results.Conflict(new { message = "Student is already enrolled in this course" });
            }
        });

        admin.MapDelete("/enrollments/{id}", async (int id) =>
        {
            using var conn = new NpgsqlConnection(DbConnectionFactory.ConnectionString);
            await conn.OpenAsync();

            using var cmd = new NpgsqlCommand("DELETE FROM Enrollments WHERE EnrollmentID = @ID", conn);
            cmd.Parameters.AddWithValue("@ID", id);
            int rows = await cmd.ExecuteNonQueryAsync();
            return rows > 0 ? Results.Ok(new { message = "Enrollment deleted" }) : Results.NotFound(new { message = "Enrollment not found" });
        });

        // ── ATTENDANCE (View All) ──
        admin.MapGet("/attendance", async () =>
        {
            using var conn = new NpgsqlConnection(DbConnectionFactory.ConnectionString);
            await conn.OpenAsync();

            var list = new List<object>();
            using var cmd = new NpgsqlCommand(
                @"SELECT a.AttendanceID, a.StudentID, s.FirstName || ' ' || s.LastName, 
                         a.CourseID, c.CourseName, a.AttendanceDate, a.Status
                  FROM Attendance a
                  JOIN Students s ON a.StudentID = s.StudentID
                  JOIN Courses c ON a.CourseID = c.CourseID
                  ORDER BY a.AttendanceDate DESC LIMIT 200", conn);

            using var reader = await cmd.ExecuteReaderAsync();
            while (await reader.ReadAsync())
            {
                list.Add(new
                {
                    attendanceID = reader.GetInt32(0),
                    studentID = reader.GetInt32(1),
                    studentName = reader.GetString(2),
                    courseID = reader.GetInt32(3),
                    courseName = reader.GetString(4),
                    date = reader.GetDateTime(5).ToString("yyyy-MM-dd"),
                    status = reader.GetString(6)
                });
            }

            return Results.Json(list);
        });

        // ── MARKS (View All) ──
        admin.MapGet("/marks", async () =>
        {
            using var conn = new NpgsqlConnection(DbConnectionFactory.ConnectionString);
            await conn.OpenAsync();

            var list = new List<object>();
            using var cmd = new NpgsqlCommand(
                @"SELECT e.EnrollmentID, s.StudentID, s.FirstName || ' ' || s.LastName,
                         c.CourseID, c.CourseName, e.Marks, e.Grade, e.GPA
                  FROM Enrollments e
                  JOIN Students s ON e.StudentID = s.StudentID
                  JOIN Courses c ON e.CourseID = c.CourseID
                  ORDER BY s.StudentID, c.CourseID", conn);

            using var reader = await cmd.ExecuteReaderAsync();
            while (await reader.ReadAsync())
            {
                list.Add(new
                {
                    enrollmentID = reader.GetInt32(0),
                    studentID = reader.GetInt32(1),
                    studentName = reader.GetString(2),
                    courseID = reader.GetInt32(3),
                    courseName = reader.GetString(4),
                    marks = reader.IsDBNull(5) ? (decimal?)null : reader.GetDecimal(5),
                    grade = reader.IsDBNull(6) ? null : reader.GetString(6),
                    gpa = reader.IsDBNull(7) ? (decimal?)null : reader.GetDecimal(7)
                });
            }

            return Results.Json(list);
        });

        // ── USERS ──
        admin.MapGet("/users", async () =>
        {
            using var conn = new NpgsqlConnection(DbConnectionFactory.ConnectionString);
            await conn.OpenAsync();

            var list = new List<object>();
            using var cmd = new NpgsqlCommand(
                "SELECT UserID, Email, Username, Role, RefID FROM Users ORDER BY UserID", conn);

            using var reader = await cmd.ExecuteReaderAsync();
            while (await reader.ReadAsync())
            {
                list.Add(new
                {
                    userID = reader.GetInt32(0),
                    email = reader.GetString(1),
                    username = reader.GetString(2),
                    role = reader.GetString(3),
                    refID = reader.IsDBNull(4) ? (int?)null : reader.GetInt32(4)
                });
            }

            return Results.Json(list);
        });

        admin.MapPost("/users", async (HttpContext context) =>
        {
            var body = await context.Request.ReadFromJsonAsync<CreateUserRequest>();
            if (body == null) return Results.BadRequest(new { message = "Invalid request" });

            string hash = SecurityService.HashPassword(body.Password);

            using var conn = new NpgsqlConnection(DbConnectionFactory.ConnectionString);
            await conn.OpenAsync();

            using var cmd = new NpgsqlCommand(
                "INSERT INTO Users (Email, Username, PasswordHash, Role, RefID) VALUES (@Email, @Username, @Hash, @Role, @RefID) RETURNING UserID",
                conn);
            cmd.Parameters.AddWithValue("@Email", body.Email);
            cmd.Parameters.AddWithValue("@Username", body.Username);
            cmd.Parameters.AddWithValue("@Hash", hash);
            cmd.Parameters.AddWithValue("@Role", body.Role);
            cmd.Parameters.AddWithValue("@RefID", (object?)body.RefID ?? DBNull.Value);

            try
            {
                int id = Convert.ToInt32(await cmd.ExecuteScalarAsync());
                return Results.Ok(new { message = "User created", userID = id });
            }
            catch (PostgresException ex) when (ex.SqlState == "23505")
            {
                return Results.Conflict(new { message = "Username or email already exists" });
            }
        });

        // ── AUDIT LOGS ──
        admin.MapGet("/audit-logs", async () =>
        {
            using var conn = new NpgsqlConnection(DbConnectionFactory.ConnectionString);
            await conn.OpenAsync();

            var list = new List<object>();
            using var cmd = new NpgsqlCommand(
                "SELECT LogID, Timestamp, Actor, Action, Details FROM AuditLogs ORDER BY LogID DESC LIMIT 100", conn);

            using var reader = await cmd.ExecuteReaderAsync();
            while (await reader.ReadAsync())
            {
                list.Add(new
                {
                    logID = reader.GetInt32(0),
                    timestamp = reader.GetDateTime(1),
                    actor = reader.GetString(2),
                    action = reader.GetString(3),
                    details = reader.IsDBNull(4) ? null : reader.GetString(4)
                });
            }

            return Results.Json(list);
        });
    }

    private static async Task<long> GetScalar(NpgsqlConnection conn, string sql)
    {
        using var cmd = new NpgsqlCommand(sql, conn);
        return Convert.ToInt64(await cmd.ExecuteScalarAsync());
    }

    // ── Request DTOs ──
    record StudentRequest(string FirstName, string LastName, string? Email, string? PhoneNumber, string? DateOfBirth, int? DepartmentID);
    record FacultyRequest(string FacultyName, string? Email, int? DepartmentID);
    record DepartmentRequest(string DepartmentName);
    record CourseRequest(string CourseName, int Credits, int? DepartmentID, int? FacultyID);
    record EnrollmentRequest(int StudentID, int CourseID);
    record CreateUserRequest(string Email, string Username, string Password, string Role, int? RefID);
}
