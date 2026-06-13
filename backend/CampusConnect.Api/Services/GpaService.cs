namespace CampusConnect.Api.Services;

/// <summary>
/// GPA calculation service using the specified grading scale.
/// </summary>
public static class GpaService
{
    /// <summary>
    /// Calculate GPA from marks using the defined scale:
    /// >= 80 → 4.0, >= 70 → 3.5, >= 60 → 3.0, >= 50 → 2.5, >= 40 → 2.0, below 40 → 0.0
    /// </summary>
    public static decimal CalculateGpa(decimal marks) => marks switch
    {
        >= 80 => 4.0m,
        >= 70 => 3.5m,
        >= 60 => 3.0m,
        >= 50 => 2.5m,
        >= 40 => 2.0m,
        _ => 0.0m
    };

    /// <summary>
    /// Calculate letter grade from marks.
    /// </summary>
    public static string CalculateGrade(decimal marks) => marks switch
    {
        >= 90 => "A+",
        >= 80 => "A",
        >= 70 => "B+",
        >= 60 => "B",
        >= 50 => "C",
        >= 40 => "D",
        _ => "F"
    };

    /// <summary>
    /// Calculate cumulative GPA from a list of individual GPAs weighted by credits.
    /// </summary>
    public static decimal CalculateCGPA(IEnumerable<(decimal gpa, int credits)> courseGpas)
    {
        decimal totalWeighted = 0;
        int totalCredits = 0;

        foreach (var (gpa, credits) in courseGpas)
        {
            totalWeighted += gpa * credits;
            totalCredits += credits;
        }

        return totalCredits > 0 ? Math.Round(totalWeighted / totalCredits, 2) : 0;
    }
}
