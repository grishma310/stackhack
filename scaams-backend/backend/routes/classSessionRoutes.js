const express = require("express");
const router = express.Router();

const {
  createSession,
  getTodaySessionsForFaculty,
  getSessionById,
  submitSession, // NEW
} = require("../controllers/classSessionController");

// Create (or return existing) session for a class/period
router.post("/create", createSession);

// List today's sessions for a faculty
router.get("/faculty/:facultyName/today", getTodaySessionsForFaculty);

// Get one session by id
router.get("/:id", getSessionById);

// Submit session attendance (single final button)
router.post("/:id/submit", submitSession);

module.exports = router;
