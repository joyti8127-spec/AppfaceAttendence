using Backend.Data;
using Backend.Models;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using System.Security.Claims;

namespace Backend.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class OfficeController : ControllerBase
    {
        private readonly AppDbContext _context;

        public OfficeController(AppDbContext context)
        {
            _context = context;
        }

        [HttpGet]
        public async Task<IActionResult> GetOfficeLocation()
        {
            var office = await _context.OfficeLocations.FirstOrDefaultAsync();
            if (office == null)
                return NotFound("No office location set.");
            return Ok(office);
        }

        [Authorize]
        [HttpPut]
        public async Task<IActionResult> UpdateOfficeLocation([FromBody] OfficeLocationDto request)
        {
            var role = User.FindFirst(ClaimTypes.Role)?.Value;
            if (role != "Admin")
                return Forbid("Only Admin can update office location.");

            var office = await _context.OfficeLocations.FirstOrDefaultAsync();
            if (office == null)
            {
                office = new OfficeLocation
                {
                    Latitude = request.Latitude,
                    Longitude = request.Longitude,
                    RadiusMeters = request.RadiusMeters,
                    StartTime = request.StartTime,
                    EndTime = request.EndTime
                };
                _context.OfficeLocations.Add(office);
            }
            else
            {
                office.Latitude = request.Latitude;
                office.Longitude = request.Longitude;
                office.RadiusMeters = request.RadiusMeters;
                office.StartTime = request.StartTime;
                office.EndTime = request.EndTime;
            }

            await _context.SaveChangesAsync();
            return Ok(office);
        }
    }

    public class OfficeLocationDto
    {
        public double Latitude { get; set; }
        public double Longitude { get; set; }
        public double RadiusMeters { get; set; }
        public string StartTime { get; set; } = "09:00";
        public string EndTime { get; set; } = "18:00";
    }
}
