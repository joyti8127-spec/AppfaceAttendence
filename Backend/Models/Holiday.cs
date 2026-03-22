namespace Backend.Models
{
    public class Holiday
    {
        public int Id { get; set; }
        public required string Name { get; set; }
        public DateTime Date { get; set; }
    }
}
