namespace CampusConnect.Api.Models;

public class User
{
    public int UserID { get; set; }
    public string Email { get; set; } = string.Empty;
    public string Username { get; set; } = string.Empty;
    public string PasswordHash { get; set; } = string.Empty;
    public string Role { get; set; } = string.Empty;
    public int? RefID { get; set; }
    public string? ResetToken { get; set; }
    public DateTime? ResetTokenExpiry { get; set; }
}

public class Student
{
    public int StudentID { get; set; }
    public string FirstName { get; set; } = string.Empty;
    public string LastName { get; set; } = string.Empty;
    public string? Email { get; set; }
    public string? PhoneNumber { get; set; }
    public DateTime? DateOfBirth { get; set; }
    public int? DepartmentID { get; set; }
    public string? DepartmentName { get; set; }
}

public class FacultyMember
{
    public int FacultyID { get; set; }
    public string FacultyName { get; set; } = string.Empty;
    public string? Email { get; set; }
    public int? DepartmentID { get; set; }
    public string? DepartmentName { get; set; }
}

public class Department
{
    public int DepartmentID { get; set; }
    public string DepartmentName { get; set; } = string.Empty;
    public int StudentCount { get; set; }
    public int FacultyCount { get; set; }
    public int CourseCount { get; set; }
}

public class Course
{
    public int CourseID { get; set; }
    public string CourseName { get; set; } = string.Empty;
    public int Credits { get; set; }
    public int? DepartmentID { get; set; }
    public string? DepartmentName { get; set; }
    public int? FacultyID { get; set; }
    public string? FacultyName { get; set; }
    public int EnrolledCount { get; set; }
}

public class Enrollment
{
    public int EnrollmentID { get; set; }
    public int StudentID { get; set; }
    public string? StudentName { get; set; }
    public int CourseID { get; set; }
    public string? CourseName { get; set; }
    public decimal? Marks { get; set; }
    public string? Grade { get; set; }
    public decimal? GPA { get; set; }
}

public class AttendanceRecord
{
    public int AttendanceID { get; set; }
    public int StudentID { get; set; }
    public string? StudentName { get; set; }
    public int CourseID { get; set; }
    public string? CourseName { get; set; }
    public DateTime AttendanceDate { get; set; }
    public string Status { get; set; } = string.Empty;
}

public class Announcement
{
    public int AnnouncementID { get; set; }
    public string Title { get; set; } = string.Empty;
    public string Description { get; set; } = string.Empty;
    public string CreatedBy { get; set; } = string.Empty;
    public DateTime CreatedDate { get; set; }
    public string RoleVisibility { get; set; } = "All";
}

public class AuditLog
{
    public int LogID { get; set; }
    public DateTime Timestamp { get; set; }
    public string Actor { get; set; } = string.Empty;
    public string Action { get; set; } = string.Empty;
    public string? Details { get; set; }
}
