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
    public class LeaveController : ControllerBase
    {
        private readonly AppDbContext _context;

        public LeaveController(AppDbContext context)
        {
            _context = context;
        }

        [HttpPost("request")]
        public async Task<IActionResult> RequestLeave([FromBody] LeaveDto request)
        {
            var userId = int.Parse(User.FindFirst(ClaimTypes.NameIdentifier)?.Value!);
            var leave = new LeaveRequest
            {
                EmployeeId = userId,
                LeaveType = request.LeaveType,
                StartDate = request.StartDate,
                EndDate = request.EndDate,
                Reason = request.Reason,
                Status = "Pending"
            };
            _context.LeaveRequests.Add(leave);
            await _context.SaveChangesAsync();
            return Ok("Leave request submitted.");
        }

        [HttpGet("my")]
        public async Task<IActionResult> GetMyLeaves()
        {
            var userId = int.Parse(User.FindFirst(ClaimTypes.NameIdentifier)?.Value!);
            var leaves = await _context.LeaveRequests.Where(l => l.EmployeeId == userId).ToListAsync();
            return Ok(leaves);
        }

        [Authorize(Roles = "Admin")]
        [HttpGet("pending")]
        public async Task<IActionResult> GetPending() => Ok(await _context.LeaveRequests.Include(l => l.Employee).Where(l => l.Status == "Pending").ToListAsync());

        [Authorize(Roles = "Admin")]
        [HttpPatch("{id}/status")]
        public async Task<IActionResult> ApproveReject(int id, [FromBody] string status)
        {
            var leave = await _context.LeaveRequests.FindAsync(id);
            if (leave == null) return NotFound();
            leave.Status = status; // Approved / Rejected
            await _context.SaveChangesAsync();
            return Ok("Leave status updated.");
        }
    }

    public class LeaveDto { public required string LeaveType { get; set; } public DateTime StartDate { get; set; } public DateTime EndDate { get; set; } public string? Reason { get; set; } }
}
