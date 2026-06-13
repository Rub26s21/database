using System;
using Npgsql;

namespace CampusConnect.Api.Data;

/// <summary>
/// Initializes database schema and seeds default data for CampusConnect.
/// Creates all tables with proper foreign keys, indexes, and seed records.
/// </summary>
public static class DbInitializer
{
    public static void Initialize(string connectionString)
    {
        using var connection = new NpgsqlConnection(connectionString);
        connection.Open();

        Console.WriteLine("🔧 Initializing database schema...");

        // ── Create Tables ──────────────────────────────────────────

        ExecuteNonQuery(connection, @"
            CREATE TABLE IF NOT EXISTS Departments (
                DepartmentID SERIAL PRIMARY KEY,
                DepartmentName VARCHAR(255) NOT NULL
            );");

        ExecuteNonQuery(connection, @"
            CREATE TABLE IF NOT EXISTS Students (
                StudentID SERIAL PRIMARY KEY,
                FirstName VARCHAR(255) NOT NULL,
                LastName VARCHAR(255) NOT NULL,
                Email VARCHAR(255),
                PhoneNumber VARCHAR(50),
                DateOfBirth DATE,
                DepartmentID INT REFERENCES Departments(DepartmentID) ON DELETE SET NULL
            );");

        ExecuteNonQuery(connection, @"
            CREATE TABLE IF NOT EXISTS Faculty (
                FacultyID SERIAL PRIMARY KEY,
                FacultyName VARCHAR(255) NOT NULL,
                Email VARCHAR(255),
                DepartmentID INT REFERENCES Departments(DepartmentID) ON DELETE SET NULL
            );");

        ExecuteNonQuery(connection, @"
            CREATE TABLE IF NOT EXISTS Courses (
                CourseID SERIAL PRIMARY KEY,
                CourseName VARCHAR(255) NOT NULL,
                Credits INT DEFAULT 3,
                DepartmentID INT REFERENCES Departments(DepartmentID) ON DELETE SET NULL,
                FacultyID INT REFERENCES Faculty(FacultyID) ON DELETE SET NULL
            );");

        ExecuteNonQuery(connection, @"
            CREATE TABLE IF NOT EXISTS Enrollments (
                EnrollmentID SERIAL PRIMARY KEY,
                StudentID INT REFERENCES Students(StudentID) ON DELETE CASCADE,
                CourseID INT REFERENCES Courses(CourseID) ON DELETE CASCADE,
                Marks DECIMAL(5,2),
                Grade VARCHAR(10),
                GPA DECIMAL(3,1),
                UNIQUE(StudentID, CourseID)
            );");

        ExecuteNonQuery(connection, @"
            CREATE TABLE IF NOT EXISTS Attendance (
                AttendanceID SERIAL PRIMARY KEY,
                StudentID INT REFERENCES Students(StudentID) ON DELETE CASCADE,
                CourseID INT REFERENCES Courses(CourseID) ON DELETE CASCADE,
                AttendanceDate DATE NOT NULL,
                Status VARCHAR(50) NOT NULL
            );");

        ExecuteNonQuery(connection, @"
            CREATE TABLE IF NOT EXISTS Announcements (
                AnnouncementID SERIAL PRIMARY KEY,
                Title VARCHAR(255) NOT NULL,
                Description TEXT NOT NULL,
                CreatedBy VARCHAR(255) NOT NULL,
                CreatedDate TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                RoleVisibility VARCHAR(50) DEFAULT 'All'
            );");

        ExecuteNonQuery(connection, @"
            CREATE TABLE IF NOT EXISTS Users (
                UserID SERIAL PRIMARY KEY,
                Email VARCHAR(255) UNIQUE NOT NULL,
                Username VARCHAR(255) UNIQUE NOT NULL,
                PasswordHash VARCHAR(255) NOT NULL,
                Role VARCHAR(50) NOT NULL,
                RefID INT,
                ResetToken VARCHAR(255),
                ResetTokenExpiry TIMESTAMP
            );");

        ExecuteNonQuery(connection, @"
            CREATE TABLE IF NOT EXISTS AuditLogs (
                LogID SERIAL PRIMARY KEY,
                Timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                Actor VARCHAR(255) NOT NULL,
                Action VARCHAR(255) NOT NULL,
                Details TEXT
            );");

        // ── Create Indexes ──────────────────────────────────────────

        ExecuteNonQuery(connection, "CREATE INDEX IF NOT EXISTS idx_students_dept ON Students(DepartmentID);");
        ExecuteNonQuery(connection, "CREATE INDEX IF NOT EXISTS idx_faculty_dept ON Faculty(DepartmentID);");
        ExecuteNonQuery(connection, "CREATE INDEX IF NOT EXISTS idx_courses_dept ON Courses(DepartmentID);");
        ExecuteNonQuery(connection, "CREATE INDEX IF NOT EXISTS idx_courses_faculty ON Courses(FacultyID);");
        ExecuteNonQuery(connection, "CREATE INDEX IF NOT EXISTS idx_enrollments_student ON Enrollments(StudentID);");
        ExecuteNonQuery(connection, "CREATE INDEX IF NOT EXISTS idx_enrollments_course ON Enrollments(CourseID);");
        ExecuteNonQuery(connection, "CREATE INDEX IF NOT EXISTS idx_attendance_student ON Attendance(StudentID);");
        ExecuteNonQuery(connection, "CREATE INDEX IF NOT EXISTS idx_attendance_course ON Attendance(CourseID);");
        ExecuteNonQuery(connection, "CREATE INDEX IF NOT EXISTS idx_users_email ON Users(Email);");
        ExecuteNonQuery(connection, "CREATE INDEX IF NOT EXISTS idx_users_role ON Users(Role);");

        // Check if admin user exists with a valid BCrypt hash
        long adminCount = ExecuteScalar(connection, "SELECT COUNT(*) FROM Users WHERE Username = 'admin';");
        bool needsReseed = false;
        if (adminCount > 0)
        {
            // Verify the stored hash is a valid BCrypt hash
            using var verifyCmd = new NpgsqlCommand("SELECT PasswordHash FROM Users WHERE Username = 'admin'", connection);
            var hash = verifyCmd.ExecuteScalar()?.ToString() ?? "";
            try { needsReseed = !BCrypt.Net.BCrypt.Verify("Admin@123", hash); }
            catch { needsReseed = true; }
        }
        else
        {
            needsReseed = true;
        }

        if (needsReseed)
        {
            Console.WriteLine("🌱 Seeding default data (re-creating users with proper password hashes)...");
            ExecuteNonQuery(connection, "DELETE FROM Users;");
            SeedData(connection);
            Console.WriteLine("✅ Database initialized with seed data.");
        }
        else
        {
            Console.WriteLine("✅ Database schema verified. Existing data preserved.");
        }
    }

    private static void SeedData(NpgsqlConnection conn)
    {
        // ── Departments ──
        ExecuteNonQuery(conn, @"
            INSERT INTO Departments (DepartmentID, DepartmentName) VALUES
            (1, 'Computer Science'),
            (2, 'Electrical Engineering'),
            (3, 'Mechanical Engineering'),
            (4, 'Business Administration'),
            (5, 'Mathematics')
            ON CONFLICT DO NOTHING;");

        // Reset sequence
        ExecuteNonQuery(conn, "SELECT setval('departments_departmentid_seq', 5, true);");

        // ── Faculty ──
        ExecuteNonQuery(conn, @"
            INSERT INTO Faculty (FacultyID, FacultyName, Email, DepartmentID) VALUES
            (1, 'Dr. Sarah Johnson', 'sarah.johnson@campusconnect.edu', 1),
            (2, 'Prof. Michael Chen', 'michael.chen@campusconnect.edu', 2),
            (3, 'Dr. Emily Williams', 'emily.williams@campusconnect.edu', 3),
            (4, 'Prof. Robert Davis', 'robert.davis@campusconnect.edu', 4),
            (5, 'Dr. Lisa Anderson', 'lisa.anderson@campusconnect.edu', 1)
            ON CONFLICT DO NOTHING;");

        ExecuteNonQuery(conn, "SELECT setval('faculty_facultyid_seq', 5, true);");

        // ── Courses ──
        ExecuteNonQuery(conn, @"
            INSERT INTO Courses (CourseID, CourseName, Credits, DepartmentID, FacultyID) VALUES
            (1, 'Introduction to Computer Science', 4, 1, 1),
            (2, 'Data Structures & Algorithms', 4, 1, 1),
            (3, 'Database Management Systems', 3, 1, 5),
            (4, 'Linear Circuits', 3, 2, 2),
            (5, 'Electromagnetic Theory', 4, 2, 2),
            (6, 'Thermodynamics', 3, 3, 3),
            (7, 'Engineering Mechanics', 4, 3, 3),
            (8, 'Business Analytics', 3, 4, 4),
            (9, 'Calculus I', 4, 5, NULL),
            (10, 'Linear Algebra', 3, 5, NULL)
            ON CONFLICT DO NOTHING;");

        ExecuteNonQuery(conn, "SELECT setval('courses_courseid_seq', 10, true);");

        // ── Students ──
        ExecuteNonQuery(conn, @"
            INSERT INTO Students (StudentID, FirstName, LastName, Email, PhoneNumber, DateOfBirth, DepartmentID) VALUES
            (1, 'John', 'Doe', 'john.doe@student.edu', '+1-555-0101', '2004-05-15', 1),
            (2, 'Jane', 'Smith', 'jane.smith@student.edu', '+1-555-0102', '2005-02-18', 2),
            (3, 'Alex', 'Johnson', 'alex.johnson@student.edu', '+1-555-0103', '2004-08-22', 1),
            (4, 'Maria', 'Garcia', 'maria.garcia@student.edu', '+1-555-0104', '2005-01-10', 3),
            (5, 'David', 'Wilson', 'david.wilson@student.edu', '+1-555-0105', '2004-11-30', 4),
            (6, 'Emma', 'Brown', 'emma.brown@student.edu', '+1-555-0106', '2005-04-05', 1),
            (7, 'James', 'Taylor', 'james.taylor@student.edu', '+1-555-0107', '2004-07-19', 2),
            (8, 'Sophie', 'Martinez', 'sophie.martinez@student.edu', '+1-555-0108', '2005-09-12', 5)
            ON CONFLICT DO NOTHING;");

        ExecuteNonQuery(conn, "SELECT setval('students_studentid_seq', 8, true);");

        // ── Enrollments ──
        ExecuteNonQuery(conn, @"
            INSERT INTO Enrollments (StudentID, CourseID, Marks, Grade, GPA) VALUES
            (1, 1, 88.50, 'A', 4.0),
            (1, 2, 75.00, 'B+', 3.5),
            (1, 3, 92.00, 'A+', 4.0),
            (2, 4, 68.00, 'B', 3.0),
            (2, 5, 72.50, 'B+', 3.5),
            (3, 1, 55.00, 'C', 2.5),
            (3, 2, 62.00, 'B-', 3.0),
            (3, 3, 45.00, 'D', 2.0),
            (4, 6, 78.00, 'B+', 3.5),
            (4, 7, 85.00, 'A', 4.0),
            (5, 8, 90.00, 'A+', 4.0),
            (6, 1, 35.00, 'F', 0.0),
            (6, 2, 82.00, 'A', 4.0),
            (7, 4, 71.00, 'B+', 3.5),
            (7, 5, 60.00, 'B-', 3.0),
            (8, 9, 95.00, 'A+', 4.0),
            (8, 10, 88.00, 'A', 4.0)
            ON CONFLICT DO NOTHING;");

        // ── Attendance (sample records for last 30 days) ──
        ExecuteNonQuery(conn, @"
            INSERT INTO Attendance (StudentID, CourseID, AttendanceDate, Status) VALUES
            (1, 1, CURRENT_DATE - INTERVAL '1 day', 'Present'),
            (1, 1, CURRENT_DATE - INTERVAL '3 days', 'Present'),
            (1, 1, CURRENT_DATE - INTERVAL '5 days', 'Present'),
            (1, 1, CURRENT_DATE - INTERVAL '7 days', 'Absent'),
            (1, 1, CURRENT_DATE - INTERVAL '9 days', 'Present'),
            (1, 2, CURRENT_DATE - INTERVAL '2 days', 'Present'),
            (1, 2, CURRENT_DATE - INTERVAL '4 days', 'Present'),
            (1, 2, CURRENT_DATE - INTERVAL '6 days', 'Absent'),
            (1, 2, CURRENT_DATE - INTERVAL '8 days', 'Present'),
            (2, 4, CURRENT_DATE - INTERVAL '1 day', 'Present'),
            (2, 4, CURRENT_DATE - INTERVAL '3 days', 'Absent'),
            (2, 4, CURRENT_DATE - INTERVAL '5 days', 'Present'),
            (2, 4, CURRENT_DATE - INTERVAL '7 days', 'Present'),
            (2, 5, CURRENT_DATE - INTERVAL '2 days', 'Present'),
            (2, 5, CURRENT_DATE - INTERVAL '4 days', 'Present'),
            (3, 1, CURRENT_DATE - INTERVAL '1 day', 'Absent'),
            (3, 1, CURRENT_DATE - INTERVAL '3 days', 'Absent'),
            (3, 1, CURRENT_DATE - INTERVAL '5 days', 'Present'),
            (3, 2, CURRENT_DATE - INTERVAL '2 days', 'Present'),
            (3, 2, CURRENT_DATE - INTERVAL '4 days', 'Absent'),
            (4, 6, CURRENT_DATE - INTERVAL '1 day', 'Present'),
            (4, 6, CURRENT_DATE - INTERVAL '3 days', 'Present'),
            (4, 7, CURRENT_DATE - INTERVAL '2 days', 'Present'),
            (5, 8, CURRENT_DATE - INTERVAL '1 day', 'Present'),
            (5, 8, CURRENT_DATE - INTERVAL '3 days', 'Present'),
            (5, 8, CURRENT_DATE - INTERVAL '5 days', 'Present'),
            (6, 1, CURRENT_DATE - INTERVAL '1 day', 'Absent'),
            (6, 1, CURRENT_DATE - INTERVAL '3 days', 'Present'),
            (6, 2, CURRENT_DATE - INTERVAL '2 days', 'Present'),
            (7, 4, CURRENT_DATE - INTERVAL '1 day', 'Present'),
            (7, 5, CURRENT_DATE - INTERVAL '2 days', 'Present'),
            (8, 9, CURRENT_DATE - INTERVAL '1 day', 'Present'),
            (8, 9, CURRENT_DATE - INTERVAL '3 days', 'Present'),
            (8, 10, CURRENT_DATE - INTERVAL '2 days', 'Present');");

        // ── Users (with BCrypt hashed passwords) ──
        string adminHash = BCrypt.Net.BCrypt.HashPassword("Admin@123");
        string facultyHash = BCrypt.Net.BCrypt.HashPassword("Faculty@123");
        string faculty2Hash = BCrypt.Net.BCrypt.HashPassword("Faculty@123");
        string studentHash = BCrypt.Net.BCrypt.HashPassword("Student@123");
        string student2Hash = BCrypt.Net.BCrypt.HashPassword("Student@123");

        ExecuteNonQuery(conn, $@"
            INSERT INTO Users (Email, Username, PasswordHash, Role, RefID) VALUES
            ('admin@campusconnect.edu', 'admin', '{EscapeSql(adminHash)}', 'Admin', NULL),
            ('sarah.johnson@campusconnect.edu', 'faculty', '{EscapeSql(facultyHash)}', 'Faculty', 1),
            ('michael.chen@campusconnect.edu', 'faculty2', '{EscapeSql(faculty2Hash)}', 'Faculty', 2),
            ('john.doe@student.edu', 'student', '{EscapeSql(studentHash)}', 'Student', 1),
            ('jane.smith@student.edu', 'student2', '{EscapeSql(student2Hash)}', 'Student', 2)
            ON CONFLICT (Username) DO NOTHING;");

        // ── Announcements ──
        ExecuteNonQuery(conn, @"
            INSERT INTO Announcements (Title, Description, CreatedBy, CreatedDate, RoleVisibility) VALUES
            ('Welcome to CampusConnect!', 'Welcome back to the new semester. All resources have been updated for the 2026 academic year. Please review your course schedules and ensure your profiles are up to date.', 'Admin', CURRENT_TIMESTAMP - INTERVAL '7 days', 'All'),
            ('Final Exam Schedule Published', 'The final examination schedule for the Spring 2026 semester has been published. Check the academics section for your individual schedule. Contact your advisor for any conflicts.', 'Admin', CURRENT_TIMESTAMP - INTERVAL '3 days', 'Student'),
            ('Faculty Workshop: AI in Education', 'A mandatory workshop on integrating AI tools in teaching will be held next Friday at 2:00 PM in the main auditorium. All faculty members are expected to attend.', 'Admin', CURRENT_TIMESTAMP - INTERVAL '2 days', 'Faculty'),
            ('Library Extended Hours', 'Starting this week, the university library will operate with extended hours (7 AM - 11 PM) to support exam preparation. Study rooms are available on a first-come basis.', 'Admin', CURRENT_TIMESTAMP - INTERVAL '1 day', 'All'),
            ('Research Paper Submission Deadline', 'Reminder: The deadline for submitting research papers for the annual conference is June 30th. Please submit through the academic portal.', 'Faculty', CURRENT_TIMESTAMP, 'Student');");

        // ── Audit Logs ──
        ExecuteNonQuery(conn, @"
            INSERT INTO AuditLogs (Actor, Action, Details) VALUES
            ('System', 'Initialization', 'Database schema created and seeded with initial data.'),
            ('System', 'User Setup', 'Created default admin, faculty, and student accounts.');");
    }

    /// <summary>
    /// Escapes single quotes in SQL string values to prevent injection in seed data.
    /// </summary>
    private static string EscapeSql(string value) => value.Replace("'", "''");

    private static void ExecuteNonQuery(NpgsqlConnection conn, string sql)
    {
        using var cmd = new NpgsqlCommand(sql, conn);
        cmd.ExecuteNonQuery();
    }

    private static long ExecuteScalar(NpgsqlConnection conn, string sql)
    {
        using var cmd = new NpgsqlCommand(sql, conn);
        return Convert.ToInt64(cmd.ExecuteScalar());
    }
}
