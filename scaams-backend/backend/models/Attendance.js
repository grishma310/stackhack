const mongoose = require("mongoose");

const attendanceSchema = new mongoose.Schema({
  regNo: { type: String, required: true },
  subject: { type: String, required: true },
  date: { type: String, required: true },
  status: { type: String, enum: ["Present", "Absent"], required: true },
  facultyId: { type: String, required: true },
  department: { type: String, required: true },
  year: { type: String, required: true },
  section: { type: String, required: true }
});

module.exports = mongoose.model("Attendance", attendanceSchema);
