const Attendance = require("../models/Attendance");
const User = require("../models/User");

// -----------------------------------------------------------------------------
// ✅ Mark Attendance (Faculty)
// -----------------------------------------------------------------------------
exports.markAttendance = async (req, res) => {
  try {
    const { facultyId, subject, department, year, section, date, attendance } = req.body;

    if (!facultyId || !subject || !department || !year || !section || !attendance) {
      return res.status(400).json({ message: "Missing required fields." });
    }

    // Check faculty exists
    const faculty = await User.findOne({ facultyId, role: "faculty" });
    if (!faculty) {
      return res.status(404).json({ message: "Faculty not found." });
    }

    // Save each student's attendance record
    const records = attendance.map((student) => ({
      regNo: student.regNo,
      subject,
      date,
      status: student.status,
      facultyId,
      department,
      year,
      section,
    }));

    await Attendance.insertMany(records);

    res.status(201).json({ message: "Attendance marked successfully.", count: records.length });
  } catch (err) {
    console.error("Error marking attendance:", err);
    res.status(500).json({ error: err.message });
  }
};

// -----------------------------------------------------------------------------
// ✅ Get Attendance Taken by Faculty
// -----------------------------------------------------------------------------
exports.getFacultyAttendance = async (req, res) => {
  try {
    const { facultyId } = req.params;

    const records = await Attendance.find({ facultyId });

    if (!records.length) {
      return res.status(404).json({ message: "No attendance found for this faculty." });
    }

    res.json(records);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
