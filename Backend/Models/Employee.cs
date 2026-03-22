namespace Backend.Models
{
    public class Employee
    {
        public int Id { get; set; }
        public required string Name { get; set; }
        public required string Email { get; set; }
        public required string Mobile { get; set; }
        public required string PasswordHash { get; set; }
        public string? FaceEmbedding { get; set; }
        public decimal SalaryPerDay { get; set; }
        public required string Role { get; set; } = "Employee"; // Admin, Employee
        public bool IsActive { get; set; } = true;
        public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    }
}
