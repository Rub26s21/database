namespace CampusConnect.Api.Services;

/// <summary>
/// Rule-based AI service for academic features.
/// Provides resume analysis, performance prediction, chatbot responses,
/// and study recommendations using heuristic logic.
/// </summary>
public static class AiService
{
    /// <summary>
    /// Analyze resume text for keyword matches and scoring.
    /// </summary>
    public static object AnalyzeResume(string resumeText)
    {
        string text = resumeText.ToLower();
        var keywords = new List<string>();
        int score = 35; // Base score

        // Technical skills
        if (text.Contains("c#") || text.Contains("dotnet") || text.Contains(".net")) { keywords.Add("C#/.NET"); score += 8; }
        if (text.Contains("python")) { keywords.Add("Python"); score += 8; }
        if (text.Contains("java") && !text.Contains("javascript")) { keywords.Add("Java"); score += 7; }
        if (text.Contains("javascript") || text.Contains("typescript")) { keywords.Add("JavaScript/TypeScript"); score += 8; }
        if (text.Contains("react") || text.Contains("angular") || text.Contains("vue")) { keywords.Add("Frontend Framework"); score += 7; }
        if (text.Contains("sql") || text.Contains("postgres") || text.Contains("database") || text.Contains("mysql")) { keywords.Add("Database/SQL"); score += 8; }
        if (text.Contains("data structures") || text.Contains("algorithms") || text.Contains("dsa")) { keywords.Add("DSA"); score += 10; }
        if (text.Contains("machine learning") || text.Contains("deep learning") || text.Contains("ai")) { keywords.Add("AI/ML"); score += 8; }
        if (text.Contains("aws") || text.Contains("azure") || text.Contains("gcp") || text.Contains("cloud")) { keywords.Add("Cloud Computing"); score += 7; }
        if (text.Contains("docker") || text.Contains("kubernetes") || text.Contains("devops")) { keywords.Add("DevOps"); score += 6; }
        if (text.Contains("git") || text.Contains("github")) { keywords.Add("Version Control"); score += 4; }
        if (text.Contains("agile") || text.Contains("scrum")) { keywords.Add("Agile Methodology"); score += 4; }

        // Soft skills & achievements
        if (text.Contains("leadership") || text.Contains("led") || text.Contains("managed")) { keywords.Add("Leadership"); score += 5; }
        if (text.Contains("internship") || text.Contains("intern")) { keywords.Add("Industry Experience"); score += 6; }
        if (text.Contains("project") || text.Contains("portfolio")) { keywords.Add("Project Experience"); score += 5; }
        if (text.Contains("certification") || text.Contains("certified")) { keywords.Add("Certifications"); score += 5; }

        score = Math.Min(score, 100);

        // Generate detailed feedback
        string feedback;
        var suggestions = new List<string>();

        if (score >= 80)
        {
            feedback = "Excellent resume! Your skill set demonstrates strong alignment with current industry requirements. " +
                       "Your profile stands out for technical roles at top-tier companies.";
            if (!keywords.Contains("Cloud Computing")) suggestions.Add("Consider adding cloud platform experience (AWS/Azure/GCP)");
            if (!keywords.Contains("DevOps")) suggestions.Add("DevOps skills would strengthen your deployment knowledge");
        }
        else if (score >= 60)
        {
            feedback = "Good foundation with room for improvement. Your technical skills are solid, but consider expanding " +
                       "your expertise in emerging technologies and adding more project experience.";
            if (!keywords.Contains("DSA")) suggestions.Add("Strengthen Data Structures & Algorithms knowledge");
            if (!keywords.Contains("Cloud Computing")) suggestions.Add("Add cloud computing skills to your profile");
            if (!keywords.Contains("Industry Experience")) suggestions.Add("Seek internship opportunities for hands-on experience");
        }
        else
        {
            feedback = "Your resume needs significant enhancement. Focus on building a stronger technical foundation, " +
                       "adding relevant projects, and developing industry-aligned skills.";
            suggestions.Add("Build projects using popular frameworks (React, .NET, Python)");
            suggestions.Add("Practice DSA problems on platforms like LeetCode");
            suggestions.Add("Earn certifications in cloud or programming languages");
            suggestions.Add("Contribute to open-source projects on GitHub");
        }

        return new { score, keywordsFound = keywords, feedback, suggestions, totalKeywords = keywords.Count };
    }

    /// <summary>
    /// Predict student performance based on current academic metrics.
    /// </summary>
    public static object PredictPerformance(decimal currentGpa, double attendanceRate, int coursesCompleted)
    {
        double probability = 0.85;
        decimal projectedCGPA = currentGpa;
        string riskLevel;
        string insights;
        var recommendations = new List<string>();

        if (currentGpa >= 3.5m && attendanceRate >= 85)
        {
            probability = 0.98;
            projectedCGPA = Math.Min(currentGpa + 0.1m, 4.0m);
            riskLevel = "Low Risk – Exemplary Performance";
            insights = "Outstanding academic trajectory! Your consistent attendance and high GPA indicate excellent " +
                       "graduation prospects. You're on track for honors distinction.";
            recommendations.Add("Apply for merit-based scholarships and academic awards");
            recommendations.Add("Consider research assistant positions with faculty");
            recommendations.Add("Begin graduate school applications if interested");
        }
        else if (currentGpa >= 3.0m && attendanceRate >= 75)
        {
            probability = 0.92;
            projectedCGPA = currentGpa + 0.05m;
            riskLevel = "Low Risk – Good Standing";
            insights = "Solid academic performance with good attendance patterns. Minor improvements in focused areas " +
                       "could push you into the top tier of your cohort.";
            recommendations.Add("Focus on courses where marks are between 70-80 for easy GPA boosts");
            recommendations.Add("Maintain or improve attendance consistency");
            recommendations.Add("Seek peer tutoring in challenging subjects");
        }
        else if (currentGpa >= 2.5m)
        {
            probability = 0.80;
            projectedCGPA = currentGpa;
            riskLevel = "Medium Risk – Needs Attention";
            insights = "Academic performance is acceptable but below average. Focused effort on attendance and " +
                       "targeted study could significantly improve your standing.";
            recommendations.Add("Attend all classes — every 5% attendance improvement correlates with +0.3 GPA");
            recommendations.Add("Form study groups for challenging courses");
            recommendations.Add("Visit office hours regularly");
            recommendations.Add("Consider reducing course load if overwhelmed");
        }
        else
        {
            probability = 0.60;
            projectedCGPA = Math.Max(currentGpa - 0.1m, 0.0m);
            riskLevel = "High Risk – Academic Probation Warning";
            insights = "Current metrics indicate significant academic risk. Immediate intervention is recommended " +
                       "to avoid academic probation and ensure graduation eligibility.";
            recommendations.Add("Schedule urgent meeting with academic advisor");
            recommendations.Add("Enroll in peer tutoring and study support programs");
            recommendations.Add("Prioritize attendance — this is the single biggest improvement lever");
            recommendations.Add("Consider course withdrawal for failing subjects to protect GPA");
            recommendations.Add("Utilize campus counseling services for academic stress management");
        }

        return new
        {
            graduationProbability = probability,
            projectedCGPA = Math.Round(projectedCGPA, 2),
            riskLevel,
            insights,
            recommendations,
            currentMetrics = new { gpa = currentGpa, attendanceRate, coursesCompleted }
        };
    }

    /// <summary>
    /// Generate AI chatbot responses for academic queries.
    /// </summary>
    public static object GetChatResponse(string message)
    {
        string msg = message.ToLower();
        string response;

        if (msg.Contains("gpa") || msg.Contains("grade"))
        {
            response = "📊 **GPA Insights**: Your GPA is calculated using this scale: A+ (≥90) = 4.0, A (≥80) = 4.0, " +
                       "B+ (≥70) = 3.5, B (≥60) = 3.0, C (≥50) = 2.5, D (≥40) = 2.0, F (<40) = 0.0. " +
                       "To improve your GPA, focus on courses where you're close to the next grade threshold. " +
                       "Even a 2-3 mark improvement can boost your GPA by 0.5 points!";
        }
        else if (msg.Contains("attendance"))
        {
            response = "📅 **Attendance Matters**: Research shows that students with 90%+ attendance score an average of " +
                       "15 marks higher than those with below 75% attendance. Regular attendance also correlates with a " +
                       "+0.7 GPA boost. Tip: Set morning alarms and study the lecture syllabus before class.";
        }
        else if (msg.Contains("exam") || msg.Contains("study") || msg.Contains("prepare"))
        {
            response = "📚 **Study Tips**: Use the Pomodoro technique (25 min focus + 5 min break). Create summary " +
                       "notes after each lecture. Practice past papers 2 weeks before exams. Form study groups for " +
                       "difficult subjects. Your brain retains 50% more when you teach concepts to others!";
        }
        else if (msg.Contains("career") || msg.Contains("job") || msg.Contains("placement"))
        {
            response = "💼 **Career Guidance**: Start building your portfolio in Year 2. Target 2-3 internships before " +
                       "graduation. Key skills in demand: Cloud Computing, Full-Stack Development, Data Analysis, and " +
                       "AI/ML. Use the Resume Analyzer tool to check your resume's industry alignment score!";
        }
        else if (msg.Contains("course") || msg.Contains("subject") || msg.Contains("elective"))
        {
            response = "📖 **Course Selection**: Choose electives that complement your major and career goals. " +
                       "Balance difficult courses with lighter ones each semester. Check faculty ratings and " +
                       "past grade distributions before selecting. Maximum 5-6 courses per semester is optimal.";
        }
        else if (msg.Contains("stress") || msg.Contains("help") || msg.Contains("overwhelm"))
        {
            response = "🌟 **Wellness Support**: It's normal to feel overwhelmed during academic peaks. " +
                       "Try breaking large tasks into smaller chunks. The campus counseling center offers free sessions. " +
                       "Regular exercise (even 30 min walks) can boost focus by 20%. Remember: your mental health " +
                       "is just as important as your grades!";
        }
        else if (msg.Contains("scholarship") || msg.Contains("financial"))
        {
            response = "🎓 **Scholarship Info**: Merit scholarships typically require GPA ≥ 3.5 and 90%+ attendance. " +
                       "Check the financial aid office for need-based grants. Many departments offer research assistantships. " +
                       "External scholarships from industry sponsors are posted monthly on the announcements board.";
        }
        else
        {
            response = "👋 **Hello!** I'm your CampusConnect AI Academic Assistant. I can help you with:\n\n" +
                       "• **GPA & Grades** - Understanding your academic performance\n" +
                       "• **Attendance** - Tips for maintaining good attendance\n" +
                       "• **Study Tips** - Exam preparation strategies\n" +
                       "• **Career & Placements** - Job market insights\n" +
                       "• **Course Selection** - Choosing the right courses\n" +
                       "• **Wellness** - Managing academic stress\n" +
                       "• **Scholarships** - Financial aid information\n\n" +
                       "Just type your question and I'll do my best to help!";
        }

        return new { response, timestamp = DateTime.UtcNow };
    }

    /// <summary>
    /// Generate personalized study recommendations based on student performance.
    /// </summary>
    public static object GetStudyRecommendations(decimal gpa, List<(string courseName, decimal marks)> coursePerformance)
    {
        var recommendations = new List<object>();
        var weakAreas = new List<string>();
        var strongAreas = new List<string>();

        foreach (var (courseName, marks) in coursePerformance)
        {
            if (marks < 50)
            {
                weakAreas.Add(courseName);
                recommendations.Add(new
                {
                    course = courseName,
                    priority = "High",
                    suggestion = $"Focus intensive study on {courseName}. Consider peer tutoring and additional practice problems.",
                    hoursPerWeek = 8
                });
            }
            else if (marks < 70)
            {
                recommendations.Add(new
                {
                    course = courseName,
                    priority = "Medium",
                    suggestion = $"You're close to a higher grade in {courseName}. Review weak topics and practice past papers.",
                    hoursPerWeek = 5
                });
            }
            else
            {
                strongAreas.Add(courseName);
                recommendations.Add(new
                {
                    course = courseName,
                    priority = "Low",
                    suggestion = $"Maintain your strong performance in {courseName}. Consider helping peers as teaching reinforces learning.",
                    hoursPerWeek = 3
                });
            }
        }

        string overallAdvice;
        if (gpa >= 3.5m)
            overallAdvice = "Excellent performance! Focus on maintaining consistency and explore advanced topics in your strong areas.";
        else if (gpa >= 2.5m)
            overallAdvice = "Good progress! Allocate more time to medium-priority courses for maximum GPA improvement potential.";
        else
            overallAdvice = "Action needed! Prioritize high-priority courses and seek academic support services immediately.";

        return new
        {
            overallAdvice,
            recommendations,
            weakAreas,
            strongAreas,
            suggestedStudyHoursPerWeek = recommendations.Cast<dynamic>().Sum(r => (int)r.hoursPerWeek)
        };
    }
}
