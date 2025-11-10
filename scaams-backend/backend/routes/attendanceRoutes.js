const express = require("express");
const router = express.Router();
const {
  getStudentAttendance,
  getTodayAbsencesForStudent,
  getAbsenceHistoryForStudent,
} = require("../controllers/attendanceController");

// Existing route: Get general attendance data for a student
router.get("/:regNo", getStudentAttendance);

// NEW: Get today's absences for a specific student
router.get("/student/:regNo/today-absences", getTodayAbsencesForStudent);

// NEW: Get the full absence history for a specific student
router.get("/student/:regNo/history-absences", getAbsenceHistoryForStudent);

module.exports = router;