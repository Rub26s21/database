using CampusConnect.Api.Data;
using Npgsql;
using QuestPDF.Fluent;
using QuestPDF.Helpers;
using QuestPDF.Infrastructure;
using ClosedXML.Excel;

namespace CampusConnect.Api.Endpoints;

/// <summary>
/// Report generation endpoints for PDF and Excel exports.
/// </summary>
public static class ReportEndpoints
{
    public static void Map(WebApplication app)
    {
        var reports = app.MapGroup("/api/reports").RequireAuthorization();

        // ── GET /api/reports/student-card/{studentId} ──
        reports.MapGet("/student-card/{studentId}", async (int studentId) =>
        {
            using var conn = new NpgsqlConnection(DbConnectionFactory.ConnectionString);
            await conn.OpenAsync();

            // Get student info
            using var studentCmd = new NpgsqlCommand(
                @"SELECT s.FirstName, s.LastName, s.Email, d.DepartmentName
                  FROM Students s LEFT JOIN Departments d ON s.DepartmentID = d.DepartmentID
                  WHERE s.StudentID = @ID", conn);
            studentCmd.Parameters.AddWithValue("@ID", studentId);

            string firstName = "", lastName = "", email = "", department = "";
            using (var reader = await studentCmd.ExecuteReaderAsync())
            {
                if (await reader.ReadAsync())
                {
                    firstName = reader.GetString(0);
                    lastName = reader.GetString(1);
                    email = reader.IsDBNull(2) ? "" : reader.GetString(2);
                    department = reader.IsDBNull(3) ? "N/A" : reader.GetString(3);
                }
                else return Results.NotFound(new { message = "Student not found" });
            }

            // Get enrollments
            var enrollments = new List<(string course, int credits, decimal? marks, string grade, decimal? gpa)>();
            using (var cmd = new NpgsqlCommand(
                @"SELECT c.CourseName, c.Credits, e.Marks, COALESCE(e.Grade, 'Pending'), e.GPA
                  FROM Enrollments e JOIN Courses c ON e.CourseID = c.CourseID
                  WHERE e.StudentID = @ID ORDER BY c.CourseName", conn))
            {
                cmd.Parameters.AddWithValue("@ID", studentId);
                using var reader = await cmd.ExecuteReaderAsync();
                while (await reader.ReadAsync())
                {
                    enrollments.Add((
                        reader.GetString(0),
                        reader.GetInt32(1),
                        reader.IsDBNull(2) ? null : reader.GetDecimal(2),
                        reader.GetString(3),
                        reader.IsDBNull(4) ? null : reader.GetDecimal(4)
                    ));
                }
            }

            // Calculate CGPA
            var validGpas = enrollments.Where(e => e.gpa.HasValue).ToList();
            decimal cgpa = validGpas.Any()
                ? Math.Round(validGpas.Sum(e => e.gpa!.Value * e.credits) / validGpas.Sum(e => e.credits), 2)
                : 0;

            QuestPDF.Settings.License = LicenseType.Community;

            var pdf = Document.Create(container =>
            {
                container.Page(page =>
                {
                    page.Size(PageSizes.A4);
                    page.Margin(40);
                    page.DefaultTextStyle(x => x.FontSize(11));

                    page.Header().Column(col =>
                    {
                        col.Item().Text("CampusConnect").FontSize(24).Bold().FontColor(Colors.Blue.Darken3);
                        col.Item().Text("Student Report Card").FontSize(16).FontColor(Colors.Grey.Darken1);
                        col.Item().PaddingBottom(10).LineHorizontal(2).LineColor(Colors.Blue.Darken3);
                    });

                    page.Content().Column(col =>
                    {
                        // Student info
                        col.Item().PaddingBottom(15).Column(info =>
                        {
                            info.Item().Text($"Name: {firstName} {lastName}").FontSize(13).Bold();
                            info.Item().Text($"Email: {email}");
                            info.Item().Text($"Department: {department}");
                            info.Item().Text($"Report Date: {DateTime.Now:MMMM dd, yyyy}");
                        });

                        // Grades table
                        col.Item().Table(table =>
                        {
                            table.ColumnsDefinition(columns =>
                            {
                                columns.RelativeColumn(3);  // Course
                                columns.RelativeColumn(1);  // Credits
                                columns.RelativeColumn(1);  // Marks
                                columns.RelativeColumn(1);  // Grade
                                columns.RelativeColumn(1);  // GPA
                            });

                            // Header
                            table.Header(header =>
                            {
                                header.Cell().Background(Colors.Blue.Darken3).Padding(5)
                                    .Text("Course").FontColor(Colors.White).Bold();
                                header.Cell().Background(Colors.Blue.Darken3).Padding(5)
                                    .Text("Credits").FontColor(Colors.White).Bold();
                                header.Cell().Background(Colors.Blue.Darken3).Padding(5)
                                    .Text("Marks").FontColor(Colors.White).Bold();
                                header.Cell().Background(Colors.Blue.Darken3).Padding(5)
                                    .Text("Grade").FontColor(Colors.White).Bold();
                                header.Cell().Background(Colors.Blue.Darken3).Padding(5)
                                    .Text("GPA").FontColor(Colors.White).Bold();
                            });

                            // Rows
                            bool alt = false;
                            foreach (var e in enrollments)
                            {
                                var bg = alt ? Colors.Grey.Lighten4 : Colors.White;
                                table.Cell().Background(bg).Padding(5).Text(e.course);
                                table.Cell().Background(bg).Padding(5).Text(e.credits.ToString());
                                table.Cell().Background(bg).Padding(5).Text(e.marks?.ToString("F1") ?? "-");
                                table.Cell().Background(bg).Padding(5).Text(e.grade);
                                table.Cell().Background(bg).Padding(5).Text(e.gpa?.ToString("F1") ?? "-");
                                alt = !alt;
                            }
                        });

                        // Summary
                        col.Item().PaddingTop(20).Column(summary =>
                        {
                            summary.Item().Text($"Cumulative GPA (CGPA): {cgpa:F2}").FontSize(14).Bold();
                            summary.Item().Text($"Total Credits: {enrollments.Sum(e => e.credits)}");
                            summary.Item().Text($"Total Courses: {enrollments.Count}");
                        });
                    });

                    page.Footer().AlignCenter().Text(text =>
                    {
                        text.Span("CampusConnect Academic Management System | ");
                        text.CurrentPageNumber();
                        text.Span(" of ");
                        text.TotalPages();
                    });
                });
            });

            var stream = new MemoryStream();
            pdf.GeneratePdf(stream);
            stream.Position = 0;

            return Results.File(stream, "application/pdf", $"ReportCard_{firstName}_{lastName}.pdf");
        });

        // ── GET /api/reports/attendance/{studentId} ──
        reports.MapGet("/attendance/{studentId}", async (int studentId) =>
        {
            using var conn = new NpgsqlConnection(DbConnectionFactory.ConnectionString);
            await conn.OpenAsync();

            // Get student name
            using var nameCmd = new NpgsqlCommand("SELECT FirstName || ' ' || LastName FROM Students WHERE StudentID = @ID", conn);
            nameCmd.Parameters.AddWithValue("@ID", studentId);
            var nameObj = await nameCmd.ExecuteScalarAsync();
            string studentName = nameObj?.ToString() ?? "Unknown";

            // Get attendance records
            var records = new List<(string course, string date, string status)>();
            using (var cmd = new NpgsqlCommand(
                @"SELECT c.CourseName, a.AttendanceDate, a.Status FROM Attendance a 
                  JOIN Courses c ON a.CourseID = c.CourseID WHERE a.StudentID = @ID 
                  ORDER BY a.AttendanceDate DESC", conn))
            {
                cmd.Parameters.AddWithValue("@ID", studentId);
                using var reader = await cmd.ExecuteReaderAsync();
                while (await reader.ReadAsync())
                    records.Add((reader.GetString(0), reader.GetDateTime(1).ToString("yyyy-MM-dd"), reader.GetString(2)));
            }

            QuestPDF.Settings.License = LicenseType.Community;

            var pdf = Document.Create(container =>
            {
                container.Page(page =>
                {
                    page.Size(PageSizes.A4);
                    page.Margin(40);
                    page.DefaultTextStyle(x => x.FontSize(11));

                    page.Header().Column(col =>
                    {
                        col.Item().Text("CampusConnect").FontSize(24).Bold().FontColor(Colors.Blue.Darken3);
                        col.Item().Text($"Attendance Report - {studentName}").FontSize(16).FontColor(Colors.Grey.Darken1);
                        col.Item().PaddingBottom(10).LineHorizontal(2).LineColor(Colors.Blue.Darken3);
                    });

                    page.Content().Table(table =>
                    {
                        table.ColumnsDefinition(columns =>
                        {
                            columns.RelativeColumn(3);
                            columns.RelativeColumn(2);
                            columns.RelativeColumn(1);
                        });

                        table.Header(header =>
                        {
                            header.Cell().Background(Colors.Blue.Darken3).Padding(5).Text("Course").FontColor(Colors.White).Bold();
                            header.Cell().Background(Colors.Blue.Darken3).Padding(5).Text("Date").FontColor(Colors.White).Bold();
                            header.Cell().Background(Colors.Blue.Darken3).Padding(5).Text("Status").FontColor(Colors.White).Bold();
                        });

                        bool alt = false;
                        foreach (var r in records)
                        {
                            var bg = alt ? Colors.Grey.Lighten4 : Colors.White;
                            var statusColor = r.status == "Present" ? Colors.Green.Darken1 : Colors.Red.Darken1;
                            table.Cell().Background(bg).Padding(5).Text(r.course);
                            table.Cell().Background(bg).Padding(5).Text(r.date);
                            table.Cell().Background(bg).Padding(5).Text(r.status).FontColor(statusColor).Bold();
                            alt = !alt;
                        }
                    });

                    page.Footer().AlignCenter().Text($"Generated on {DateTime.Now:MMMM dd, yyyy}");
                });
            });

            var stream = new MemoryStream();
            pdf.GeneratePdf(stream);
            stream.Position = 0;

            return Results.File(stream, "application/pdf", $"Attendance_{studentName.Replace(" ", "_")}.pdf");
        });

        // ── GET /api/reports/export/students ──
        reports.MapGet("/export/students", async () =>
        {
            using var conn = new NpgsqlConnection(DbConnectionFactory.ConnectionString);
            await conn.OpenAsync();

            using var workbook = new XLWorkbook();
            var ws = workbook.Worksheets.Add("Students");

            // Headers
            ws.Cell(1, 1).Value = "Student ID";
            ws.Cell(1, 2).Value = "First Name";
            ws.Cell(1, 3).Value = "Last Name";
            ws.Cell(1, 4).Value = "Email";
            ws.Cell(1, 5).Value = "Phone";
            ws.Cell(1, 6).Value = "Department";
            ws.Cell(1, 7).Value = "CGPA";

            var headerRange = ws.Range(1, 1, 1, 7);
            headerRange.Style.Font.Bold = true;
            headerRange.Style.Fill.BackgroundColor = XLColor.DarkBlue;
            headerRange.Style.Font.FontColor = XLColor.White;

            using var cmd = new NpgsqlCommand(
                @"SELECT s.StudentID, s.FirstName, s.LastName, s.Email, s.PhoneNumber, 
                         COALESCE(d.DepartmentName, 'N/A'),
                         COALESCE((SELECT ROUND(AVG(e.GPA), 2) FROM Enrollments e WHERE e.StudentID = s.StudentID AND e.GPA IS NOT NULL), 0)
                  FROM Students s LEFT JOIN Departments d ON s.DepartmentID = d.DepartmentID
                  ORDER BY s.StudentID", conn);

            int row = 2;
            using var reader = await cmd.ExecuteReaderAsync();
            while (await reader.ReadAsync())
            {
                ws.Cell(row, 1).Value = reader.GetInt32(0);
                ws.Cell(row, 2).Value = reader.GetString(1);
                ws.Cell(row, 3).Value = reader.GetString(2);
                ws.Cell(row, 4).Value = reader.IsDBNull(3) ? "" : reader.GetString(3);
                ws.Cell(row, 5).Value = reader.IsDBNull(4) ? "" : reader.GetString(4);
                ws.Cell(row, 6).Value = reader.GetString(5);
                ws.Cell(row, 7).Value = reader.GetDecimal(6);
                row++;
            }

            ws.Columns().AdjustToContents();

            var stream = new MemoryStream();
            workbook.SaveAs(stream);
            stream.Position = 0;

            return Results.File(stream,
                "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
                "Students_Report.xlsx");
        }).RequireAuthorization("AdminOnly");

        // ── GET /api/reports/export/enrollments ──
        reports.MapGet("/export/enrollments", async () =>
        {
            using var conn = new NpgsqlConnection(DbConnectionFactory.ConnectionString);
            await conn.OpenAsync();

            using var workbook = new XLWorkbook();
            var ws = workbook.Worksheets.Add("Enrollments");

            ws.Cell(1, 1).Value = "Student";
            ws.Cell(1, 2).Value = "Course";
            ws.Cell(1, 3).Value = "Credits";
            ws.Cell(1, 4).Value = "Marks";
            ws.Cell(1, 5).Value = "Grade";
            ws.Cell(1, 6).Value = "GPA";

            var headerRange = ws.Range(1, 1, 1, 6);
            headerRange.Style.Font.Bold = true;
            headerRange.Style.Fill.BackgroundColor = XLColor.DarkBlue;
            headerRange.Style.Font.FontColor = XLColor.White;

            using var cmd = new NpgsqlCommand(
                @"SELECT s.FirstName || ' ' || s.LastName, c.CourseName, c.Credits, e.Marks, e.Grade, e.GPA
                  FROM Enrollments e 
                  JOIN Students s ON e.StudentID = s.StudentID
                  JOIN Courses c ON e.CourseID = c.CourseID
                  ORDER BY s.LastName, c.CourseName", conn);

            int row = 2;
            using var reader = await cmd.ExecuteReaderAsync();
            while (await reader.ReadAsync())
            {
                ws.Cell(row, 1).Value = reader.GetString(0);
                ws.Cell(row, 2).Value = reader.GetString(1);
                ws.Cell(row, 3).Value = reader.GetInt32(2);
                ws.Cell(row, 4).Value = reader.IsDBNull(3) ? "-" : reader.GetDecimal(3).ToString("F1");
                ws.Cell(row, 5).Value = reader.IsDBNull(4) ? "Pending" : reader.GetString(4);
                ws.Cell(row, 6).Value = reader.IsDBNull(5) ? "-" : reader.GetDecimal(5).ToString("F1");
                row++;
            }

            ws.Columns().AdjustToContents();

            var stream = new MemoryStream();
            workbook.SaveAs(stream);
            stream.Position = 0;

            return Results.File(stream,
                "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
                "Enrollments_Report.xlsx");
        }).RequireAuthorization("AdminOnly");
    }
}
