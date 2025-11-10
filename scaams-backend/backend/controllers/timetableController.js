const Timetable = require("../models/Timetable");
const User = require("../models/User");

// -----------------------------------------------------------------------------
// ✅ Get Timetable for Student (auto-detects today's day)
// -----------------------------------------------------------------------------
exports.getStudentTimetable = async (req, res) => {
  try {
    const { regNo } = req.params;
    const student = await User.findOne({ regNo });

    if (!student) {
      return res.status(404).json({ message: "Student not found." });
    }

    // 🗓 Get current weekday (e.g., Monday, Tuesday, etc.)
    const today = new Date().toLocaleString("en-IN", { weekday: "long" });

    const timetable = await Timetable.findOne({
      department: student.department,
      year: student.year,
      section: student.section,
      day: today, // <-- Automatically match today's day
    });

    if (!timetable) {
      return res.status(404).json({ message: "No timetable found for today." });
    }

    res.json(timetable.classes || []);
  } catch (err) {
    console.error("Error fetching timetable:", err);
    res.status(500).json({ error: err.message });
  }
};
