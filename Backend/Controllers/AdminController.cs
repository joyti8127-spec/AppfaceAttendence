using Backend.Data;
using Backend.Models;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using System.Security.Claims;

namespace Backend.Controllers
{
    [Authorize(Roles = "Admin")]
    [ApiController]
    [Route("api/[controller]")]
    public class AdminController : ControllerBase
    {
        private readonly AppDbContext _context;

        public AdminController(AppDbContext context)
        {
            _context = context;
        }

        // 📊 Premium Dashboard Summary
        [HttpGet("summary")]
        public async Task<IActionResult> GetSummary()
        {
            var totalEmployees = await _context.Employees.CountAsync(e => e.Role != "Admin");
            var today = DateTime.Today;
            var todayRecords = await _context.Attendances.Where(a => a.Date == today).ToListAsync();

            return Ok(new
            {
                TotalEmployees = totalEmployees,
                Present = todayRecords.Count(a => a.Status == "Present" || a.Status == "Late"),
                Late = todayRecords.Count(a => a.Status == "Late"),
                Absent = totalEmployees - todayRecords.Count(a => a.Status != "Absent"),
                PendingLeaves = await _context.LeaveRequests.CountAsync(l => l.Status == "Pending")
            });
        }

        // ➕ Admin Adds New Employee
        [HttpPost("employees")]
        public async Task<IActionResult> AddEmployee([FromBody] AddEmployeeDto req)
        {
            if (await _context.Employees.AnyAsync(e => e.Email == req.Email))
                return BadRequest("Email already exists.");

            var emp = new Employee
            {
                Name = req.Name,
                Email = req.Email,
                Mobile = req.Mobile,
                PasswordHash = req.Password, // Simple for demo, would hash in production
                Role = "Employee",
                IsActive = true,
                SalaryPerDay = req.SalaryPerDay
            };

            _context.Employees.Add(emp);
            await _context.SaveChangesAsync();
            return Ok("Employee added successfully.");
        }

        [HttpGet("employees")]
        public async Task<IActionResult> GetEmployees() => Ok(await _context.Employees.Where(e => e.Role != "Admin").ToListAsync());

        // 🕒 Full Attendance View for Admin
        [HttpGet("all-attendance")]
        public async Task<IActionResult> GetAllAttendance([FromQuery] DateTime? date)
        {
            var targetDate = date ?? DateTime.Today;
            var records = await _context.Attendances
                .Include(a => a.Employee)
                .Where(a => a.Date == targetDate.Date)
                .Select(a => new {
                    a.Id,
                    EmployeeName = a.Employee!.Name,
                    a.PunchInTime,
                    a.PunchOutTime,
                    a.TotalWorkingHours,
                    a.Status,
                    a.IsMissedPunchOut
                })
                .ToListAsync();

            return Ok(records);
        }

        [HttpPatch("employees/{id}/status")]
        public async Task<IActionResult> SetEmployeeStatus(int id, [FromBody] bool isActive)
        {
            var emp = await _context.Employees.FindAsync(id);
            if (emp == null) return NotFound();
            emp.IsActive = isActive;
            await _context.SaveChangesAsync();
            return Ok("Status updated.");
        }
    }

    public class AddEmployeeDto 
    { 
        public required string Name { get; set; } 
        public required string Email { get; set; } 
        public required string Mobile { get; set; } 
        public required string Password { get; set; }
        public decimal SalaryPerDay { get; set; }
    }
}
