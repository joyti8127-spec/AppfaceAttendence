using Backend.Data;
using Backend.Models;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using System.Security.Claims;
using System.Text;

namespace Backend.Controllers
{
    [Authorize]
    [ApiController]
    [Route("api/[controller]")]
    public class ReportController : ControllerBase
    {
        private readonly AppDbContext _context;

        public ReportController(AppDbContext context)
        {
            _context = context;
        }

        // GET: /api/report/my-salary — for individual employee
        [HttpGet("my-salary")]
        public async Task<IActionResult> GetMySalary()
        {
            var userId = int.Parse(User.FindFirst(ClaimTypes.NameIdentifier)?.Value!);
            var employee = await _context.Employees.FindAsync(userId);
            if (employee == null) return NotFound();

            var startOfMonth = new DateTime(DateTime.Now.Year, DateTime.Now.Month, 1);
            var endOfMonth = startOfMonth.AddMonths(1).AddDays(-1);

            var presentDays = await _context.Attendances
                .CountAsync(a => a.EmployeeId == userId && a.Date >= startOfMonth && a.Date <= endOfMonth && (a.Status == "Present" || a.Status == "Late"));

            var totalSalary = employee.SalaryPerDay * presentDays;

            return Ok(new {
                EmployeeName = employee.Name,
                DaysPresent = presentDays,
                SalaryPerDay = employee.SalaryPerDay,
                TotalEarnings = totalSalary,
                Month = DateTime.Now.ToString("MMMM yyyy")
            });
        }

        [Authorize(Roles = "Admin")]
        [HttpGet("admin/all-salaries")]
        public async Task<IActionResult> GetAllSalaries()
        {
            var startOfMonth = new DateTime(DateTime.Now.Year, DateTime.Now.Month, 1);
            var endOfMonth = startOfMonth.AddMonths(1).AddDays(-1);

            var employees = await _context.Employees.Where(e => e.IsActive).ToListAsync();
            var report = new List<object>();

            foreach(var emp in employees)
            {
                var presentDays = await _context.Attendances
                    .CountAsync(a => a.EmployeeId == emp.Id && a.Date >= startOfMonth && a.Date <= endOfMonth && (a.Status == "Present" || a.Status == "Late"));
                
                report.Add(new {
                    Id = emp.Id,
                    Name = emp.Name,
                    DaysPresent = presentDays,
                    SalaryPerDay = emp.SalaryPerDay,
                    MonthlySalary = emp.SalaryPerDay * presentDays
                });
            }

            return Ok(report);
        }

        [Authorize(Roles = "Admin")]
        [HttpGet("admin/export")]
        public async Task<IActionResult> ExportToCsv()
        {
            var startOfMonth = new DateTime(DateTime.Now.Year, DateTime.Now.Month, 1);
            var endOfMonth = startOfMonth.AddMonths(1).AddDays(-1);

            var employees = await _context.Employees.Where(e => e.IsActive).ToListAsync();
            var csv = new StringBuilder();
            csv.AppendLine("Employee ID,Name,Salary Per Day,Days Present,Total Monthly Salary");

            foreach(var emp in employees)
            {
                var presentDays = await _context.Attendances
                    .CountAsync(a => a.EmployeeId == emp.Id && a.Date >= startOfMonth && a.Date <= endOfMonth && (a.Status == "Present" || a.Status == "Late"));
                
                csv.AppendLine($"{emp.Id},{emp.Name},{emp.SalaryPerDay},{presentDays},{emp.SalaryPerDay * presentDays}");
            }

            var bytes = Encoding.UTF8.GetBytes(csv.ToString());
            return File(bytes, "text/csv", $"Salary_Report_{DateTime.Now:MMM_yyyy}.csv");
        }
    }
}
