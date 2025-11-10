const express = require("express");
const router = express.Router();
const { markAttendance, getFacultyAttendance } = require("../controllers/facultyController");

// ✅ Faculty marks attendance
router.post("/attendance", markAttendance);

// ✅ Faculty views attendance records they marked
router.get("/attendance/:facultyId", getFacultyAttendance);

module.exports = router;
