using Backend.Data;
using Backend.Models;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using System.Security.Claims;

namespace Backend.Controllers
{
    [Authorize]
    [ApiController]
    [Route("api/[controller]")]
    public class AttendanceController : ControllerBase
    {
        private readonly AppDbContext _context;

        public AttendanceController(AppDbContext context)
        {
            _context = context;
        }

        // GET: api/attendance/status — current day status
        [HttpGet("status")]
        public async Task<IActionResult> GetStatus()
        {
            var userId = GetUserId();
            var today = DateTime.Today;
            var record = await _context.Attendances.FirstOrDefaultAsync(a => a.EmployeeId == userId && a.Date == today);
            var office = await _context.OfficeLocations.FirstOrDefaultAsync();

            return Ok(new { 
                punchedIn = record != null, 
                punchedOut = record?.PunchOutTime != null,
                todayStatus = record?.Status ?? "Not Marked",
                officeHours = office != null && !string.IsNullOrEmpty(office.StartTime) && !string.IsNullOrEmpty(office.EndTime)
                    ? $"{office.StartTime} - {office.EndTime}" 
                    : "09:00 - 18:00"
            });
        }

        [HttpPost("punchin")]
        public async Task<IActionResult> PunchIn([FromBody] PunchInDto request)
        {
            var userId = GetUserId();
            var today = DateTime.Today;

            if (await _context.Attendances.AnyAsync(a => a.EmployeeId == userId && a.Date == today))
            {
                return BadRequest("Already punched in for today.");
            }

            var office = await _context.OfficeLocations.FirstOrDefaultAsync();
            if (office != null)
            {
                var distance = GetDistance(request.Latitude, request.Longitude, office.Latitude, office.Longitude);
                if (distance > office.RadiusMeters)
                {
                    return BadRequest($"Too far from office ({Math.Round(distance)}m). Distance allowed: {office.RadiusMeters}m.");
                }
            }

            var lateLimit = new TimeSpan(9, 30, 0); // fallback
            if (office != null && TimeSpan.TryParse(office.StartTime, out var parsedStart))
            {
                lateLimit = parsedStart.Add(TimeSpan.FromMinutes(15)); // 15 min grace period
            }

            var record = new AttendanceRecord
            {
                EmployeeId = userId,
                Date = today,
                PunchInTime = DateTime.Now,
                PunchInLatitude = request.Latitude,
                PunchInLongitude = request.Longitude,
                PunchInSelfieBase64 = request.FaceImageBase64,
                Status = DateTime.Now.TimeOfDay > lateLimit ? "Late" : "Present"
            };

            _context.Attendances.Add(record);
            await _context.SaveChangesAsync();

            return Ok("Punched in successfully.");
        }

        [HttpPost("punchout")]
        public async Task<IActionResult> PunchOut([FromBody] PunchOutDto request)
        {
            var userId = GetUserId();
            var today = DateTime.Today;
            var record = await _context.Attendances.FirstOrDefaultAsync(a => a.EmployeeId == userId && a.Date == today);

            if (record == null) return BadRequest("No punch-in recorded for today.");
            if (record.PunchOutTime != null) return BadRequest("Already punched out.");

            record.PunchOutTime = DateTime.Now;
            record.PunchOutLatitude = request.Latitude;
            record.PunchOutLongitude = request.Longitude;

            // Calculate hours
            var diff = (record.PunchOutTime.Value - record.PunchInTime).TotalHours;
            record.TotalWorkingHours = Math.Round(diff, 2);

            await _context.SaveChangesAsync();

            return Ok("Punched out successfully.");
        }

        [HttpGet("history")]
        public async Task<IActionResult> GetHistory([FromQuery] DateTime? start, [FromQuery] DateTime? end)
        {
            var userId = GetUserId();
            var query = _context.Attendances.Where(a => a.EmployeeId == userId);

            if (start.HasValue) query = query.Where(a => a.Date >= start.Value);
            if (end.HasValue) query = query.Where(a => a.Date <= end.Value);

            var history = await query.OrderByDescending(a => a.Date).ToListAsync();
            return Ok(history);
        }

        private int GetUserId() => int.Parse(User.FindFirst(ClaimTypes.NameIdentifier)?.Value!);

        private double GetDistance(double lat1, double lon1, double lat2, double lon2)
        {
            var R = 6371e3; // metres
            var p1 = lat1 * Math.PI / 180;
            var p2 = lat2 * Math.PI / 180;
            var dp = (lat2 - lat1) * Math.PI / 180;
            var dl = (lon2 - lon1) * Math.PI / 180;

            var a = Math.Sin(dp / 2) * Math.Sin(dp / 2) + Math.Cos(p1) * Math.Cos(p2) * Math.Sin(dl / 2) * Math.Sin(dl / 2);
            var c = 2 * Math.Atan2(Math.Sqrt(a), Math.Sqrt(1 - a));

            return R * c; 
        }
    }

    public class PunchInDto
    {
        public double Latitude { get; set; }
        public double Longitude { get; set; }
        public string? FaceImageBase64 { get; set; }
    }

    public class PunchOutDto
    {
        public double Latitude { get; set; }
        public double Longitude { get; set; }
    }
}
