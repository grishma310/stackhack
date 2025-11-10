const Attendance = require("../models/Attendance");
const dayjs = require("dayjs");
const ClassSession = require("../models/ClassSession");

// GET /api/attendance/:regNo
// Existing function to get general attendance data
exports.getStudentAttendance = async (req, res) => {
  try {
    const { regNo } = req.params;

    // Find all attendance records for this student
    const records = await Attendance.find({ regNo });

    if (!records.length)
      return res.status(404).json({ message: "No attendance data available." });

    res.json(records);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// GET /api/attendance/student/:regNo/today-absences
// NEW function to get absences for the current date
exports.getTodayAbsencesForStudent = async (req, res) => {
  try {
    const { regNo } = req.params;
    const today = dayjs().format("YYYY-MM-DD");

    // Find class sessions today where the student is marked as 'Absent'
    const sessions = await ClassSession.find({
      date: today,
      "students.regNo": regNo,
      "students.status": "Absent",
    })
      .select("subject facultyName department year section period date")
      .sort({ period: 1 });

    res.json(sessions || []);
  } catch (err) {
    console.error("getTodayAbsencesForStudent error:", err);
    res.status(500).json({ error: "Failed to load today's absences" });
  }
};

// GET /api/attendance/student/:regNo/history-absences
// NEW function to get the full history of absences
exports.getAbsenceHistoryForStudent = async (req, res) => {
  try {
    const { regNo } = req.params;

    // Find all class sessions where the student is marked as 'Absent'
    const sessions = await ClassSession.find({
      "students.regNo": regNo,
      "students.status": "Absent",
    })
      .select("subject facultyName department year section period date")
      // Sort by most recent date first, then by period
      .sort({ date: -1, period: 1 });

    res.json(sessions || []);
  } catch (err) {
    console.error("getAbsenceHistoryForStudent error:", err);
    res.status(500).json({ error: "Failed to load absence history" });
  }
};