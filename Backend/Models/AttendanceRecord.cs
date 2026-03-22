namespace Backend.Models
{
    public class AttendanceRecord
    {
        public int Id { get; set; }
        public int EmployeeId { get; set; }
        public Employee? Employee { get; set; }
        public DateTime Date { get; set; }
        
        // Punch In Details
        public DateTime PunchInTime { get; set; }
        public double PunchInLatitude { get; set; }
        public double PunchInLongitude { get; set; }
        public string? PunchInSelfieBase64 { get; set; }

        // Punch Out Details
        public DateTime? PunchOutTime { get; set; }
        public double? PunchOutLatitude { get; set; }
        public double? PunchOutLongitude { get; set; }
        public bool IsMissedPunchOut { get; set; } = false;

        // Auto Calculations
        public double? TotalWorkingHours { get; set; }
        
        // Status & Approval
        public string? Status { get; set; } // Present, Absent, Late, Half Day
        public bool IsApproved { get; set; } = false;
        public string? AdminNote { get; set; }
    }
}
