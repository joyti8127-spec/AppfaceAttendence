using Backend.Data;
using Backend.Models;
using Microsoft.EntityFrameworkCore;

var optionsBuilder = new DbContextOptionsBuilder<AppDbContext>();
optionsBuilder.UseSqlServer("Data Source=DESKTOP-2F0GDOK;Initial Catalog=jhgjhg;Persist Security Info=True;User Id=sa;Password=123456;TrustServerCertificate=true;");

var ctx = new AppDbContext(optionsBuilder.Options);
var employees = ctx.Employees.ToList();

Console.WriteLine($"DB Users Found: {employees.Count}");
foreach(var e in employees) {
    Console.WriteLine($"Email: {e.Email}, Role: {e.Role}, IsActive: {e.IsActive}");
}
