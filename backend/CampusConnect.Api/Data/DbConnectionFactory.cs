using System;
using System.IO;
using System.Text.Json;

namespace CampusConnect.Api.Data;

/// <summary>
/// Manages PostgreSQL/Supabase connection string initialization.
/// Prompts for connection string on first run if not configured.
/// </summary>
public static class DbConnectionFactory
{
    private static string? _connectionString;

    public static string ConnectionString
    {
        get => _connectionString ?? throw new InvalidOperationException("Connection string not initialized. Call Initialize() first.");
    }

    /// <summary>
    /// Initialize the connection string from appsettings.json.
    /// If not configured, prompts user for Supabase connection details.
    /// </summary>
    public static void Initialize()
    {
        string configPath = Path.Combine(AppContext.BaseDirectory, "appsettings.json");

        if (!File.Exists(configPath))
        {
            PromptAndSaveConnectionString(configPath);
            return;
        }

        try
        {
            string json = File.ReadAllText(configPath);
            using var doc = JsonDocument.Parse(json);

            if (doc.RootElement.TryGetProperty("ConnectionStrings", out var connStrings) &&
                connStrings.TryGetProperty("DefaultConnection", out var defConn))
            {
                string? connStr = defConn.GetString();
                if (!string.IsNullOrWhiteSpace(connStr))
                {
                    _connectionString = connStr;
                    return;
                }
            }
        }
        catch (Exception ex)
        {
            Console.WriteLine($"Error reading appsettings.json: {ex.Message}");
        }

        // Connection string is empty or invalid — prompt user
        PromptAndSaveConnectionString(configPath);
    }

    private static void PromptAndSaveConnectionString(string configPath)
    {
        Console.WriteLine("╔══════════════════════════════════════════════════════════════╗");
        Console.WriteLine("║          CampusConnect – Database Configuration             ║");
        Console.WriteLine("╠══════════════════════════════════════════════════════════════╣");
        Console.WriteLine("║  Supabase/PostgreSQL connection string not found.           ║");
        Console.WriteLine("║  Please enter your connection string below.                 ║");
        Console.WriteLine("║                                                              ║");
        Console.WriteLine("║  Example:                                                    ║");
        Console.WriteLine("║  Host=<host>;Port=5432;Database=postgres;                    ║");
        Console.WriteLine("║  Username=postgres;Password=<password>                       ║");
        Console.WriteLine("╚══════════════════════════════════════════════════════════════╝");
        Console.WriteLine();
        Console.Write("Connection String: ");

        string? connStr = Console.ReadLine()?.Trim();

        if (string.IsNullOrEmpty(connStr))
        {
            Console.WriteLine("Connection string cannot be empty. Exiting.");
            Environment.Exit(1);
        }

        // Read existing config or create new
        string existingJson = File.Exists(configPath) ? File.ReadAllText(configPath) : "{}";
        using var existingDoc = JsonDocument.Parse(existingJson);

        // Build updated config preserving existing settings
        var options = new JsonSerializerOptions { WriteIndented = true };
        var configDict = JsonSerializer.Deserialize<Dictionary<string, object>>(existingJson) 
            ?? new Dictionary<string, object>();

        configDict["ConnectionStrings"] = new Dictionary<string, string>
        {
            { "DefaultConnection", connStr }
        };

        File.WriteAllText(configPath, JsonSerializer.Serialize(configDict, options));
        _connectionString = connStr;

        Console.Clear();
        Console.WriteLine("✅ Connection string saved to appsettings.json");
    }
}
