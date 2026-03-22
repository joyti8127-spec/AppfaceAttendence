using Backend.Data;
using Backend.Models;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace Backend.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class TestController : ControllerBase
    {
        private readonly AppDbContext _context;

        public TestController(AppDbContext context)
        {
            _context = context;
        }

        [HttpPost("seed")]
        public async Task<IActionResult> SeedAll()
        {
            try
            {
                // Reset Office Location
                _context.OfficeLocations.RemoveRange(_context.OfficeLocations);
                _context.OfficeLocations.Add(new OfficeLocation
                {
                    Latitude = 28.401841,
                    Longitude = 76.954080,
                    RadiusMeters = 500
                });

                // Update or Add System Admin
                var admin = await _context.Employees.FirstOrDefaultAsync(e => e.Email == "admin@example.com");
                if (admin == null)
                {
                    _context.Employees.Add(new Employee
                    {
                        Name = "System Admin",
                        Email = "admin@example.com",
                        Mobile = "9988776655",
                        PasswordHash = "admin123", // FORCED PASSWORD
                        Role = "Admin",
                        IsActive = true,
                        SalaryPerDay = 1500
                    });
                }
                else
                {
                    admin.PasswordHash = "admin123"; // Reset if exists
                    admin.Role = "Admin";
                    admin.IsActive = true;
                }

                // Update or Add Demo Employee
                var emp = await _context.Employees.FirstOrDefaultAsync(e => e.Email == "john@example.com");
                if (emp == null)
                {
                    _context.Employees.Add(new Employee
                    {
                        Name = "John Doe",
                        Email = "john@example.com",
                        Mobile = "8877665544",
                        PasswordHash = "password123",
                        Role = "Employee",
                        IsActive = true,
                        SalaryPerDay = 800
                    });
                }
                else
                {
                    emp.PasswordHash = "password123";
                }

                await _context.SaveChangesAsync();
                return Ok("✅ All users synced. Admin: admin@example.com / admin123");
            }
            catch (Exception ex)
            {
                return BadRequest(ex.Message);
            }
        }
    }
}
