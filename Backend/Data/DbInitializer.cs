using Microsoft.EntityFrameworkCore;
using Backend.Data;

namespace Backend.Data
{
    public static class DbInitializer
    {
        public static void Initialize(AppDbContext context)
        {
            // SYNC ALL TABLES - This is a development safe-check
            try
            {
                // Force sync columns for OfficeLocations
                string[] queries = {
                    "IF NOT EXISTS (SELECT * FROM INFORMATION_SCHEMA.COLUMNS WHERE TABLE_NAME = 'OfficeLocations' AND COLUMN_NAME = 'StartTime') BEGIN ALTER TABLE OfficeLocations ADD StartTime NVARCHAR(MAX) DEFAULT '09:00' WITH VALUES; END",
                    "IF NOT EXISTS (SELECT * FROM INFORMATION_SCHEMA.COLUMNS WHERE TABLE_NAME = 'OfficeLocations' AND COLUMN_NAME = 'EndTime') BEGIN ALTER TABLE OfficeLocations ADD EndTime NVARCHAR(MAX) DEFAULT '18:00' WITH VALUES; END"
                };

                foreach (var q in queries)
                {
                    context.Database.ExecuteSqlRaw(q);
                }
            }
            catch (Exception ex)
            {
                Console.WriteLine("CRITICAL DB SYNC FAIL: " + ex.Message);
            }
        }
    }
}
