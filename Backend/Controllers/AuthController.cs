using Backend.Data;
using Backend.Models;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Microsoft.IdentityModel.Tokens;
using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using System.Text;

namespace Backend.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class AuthController : ControllerBase
    {
        private readonly AppDbContext _context;
        private readonly IConfiguration _configuration;

        public AuthController(AppDbContext context, IConfiguration configuration)
        {
            _context = context;
            _configuration = configuration;
        }

        [HttpPost("login")]
        public async Task<IActionResult> Login([FromBody] LoginDto request)
        {
            var user = await _context.Employees.FirstOrDefaultAsync(u => u.Email == request.Email);
            if (user == null || user.PasswordHash != request.Password) 
            {
                return Unauthorized("Invalid email or password.");
            }

            if (!user.IsActive) return StatusCode(403, "Account is deactivated. Please contact support.");

            var token = GenerateJwtToken(user);
            return Ok(new { Token = token, UserId = user.Id, Role = user.Role, Name = user.Name });
        }

        [HttpPost("register")]
        public async Task<IActionResult> Register([FromBody] RegisterDto request)
        {
            if (await _context.Employees.AnyAsync(e => e.Email == request.Email))
            {
                return BadRequest("Email already exists.");
            }

            var employee = new Employee
            {
                Name = request.Name,
                Email = request.Email,
                Mobile = request.Mobile,
                PasswordHash = request.Password,
                Role = request.Role,
                IsActive = true,
                SalaryPerDay = 800 // Default from text
            };

            _context.Employees.Add(employee);
            await _context.SaveChangesAsync();

            return Ok("User registered successfully.");
        }

        private string GenerateJwtToken(Employee user)
        {
            var authClaims = new List<Claim>
            {
                new Claim(ClaimTypes.NameIdentifier, user.Id.ToString()),
                new Claim(ClaimTypes.Email, user.Email),
                new Claim(ClaimTypes.Role, user.Role),
                new Claim(JwtRegisteredClaimNames.Jti, Guid.NewGuid().ToString()),
            };

            var authSigningKey = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(_configuration["Jwt:Key"]!));

            var token = new JwtSecurityToken(
                issuer: _configuration["Jwt:Issuer"],
                audience: _configuration["Jwt:Audience"],
                expires: DateTime.Now.AddHours(24),
                claims: authClaims,
                signingCredentials: new SigningCredentials(authSigningKey, SecurityAlgorithms.HmacSha256)
            );

            return new JwtSecurityTokenHandler().WriteToken(token);
        }
    }

    public class LoginDto { public required string Email { get; set; } public required string Password { get; set; } }
    public class RegisterDto { public required string Name { get; set; } public required string Email { get; set; } public required string Mobile { get; set; } public required string Password { get; set; } public string Role { get; set; } = "Employee"; }
}
