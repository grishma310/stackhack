const express = require("express");
const router = express.Router();
const { getStudentTimetable } = require("../controllers/timetableController");

// ✅ Route to fetch student's timetable
router.get("/:regNo", getStudentTimetable);

module.exports = router;
