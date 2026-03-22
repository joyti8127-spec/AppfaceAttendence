namespace Backend.Models
{
    public class OfficeLocation
    {
        public int Id { get; set; }
        public double Latitude { get; set; }
        public double Longitude { get; set; }
        public double RadiusMeters { get; set; } 
        public string? StartTime { get; set; } = "09:00"; 
        public string? EndTime { get; set; } = "18:00";   
    }
}
