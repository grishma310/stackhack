const express = require("express");
const {
  createAssignment,
  getAssignments,
  getAssignmentsByFaculty,
  deleteAssignment,
} = require("../controllers/assignmentController");

const router = express.Router();

// Faculty posts assignment
router.post("/create", createAssignment);

// Faculty history (by faculty name)
router.get("/faculty/:facultyName", getAssignmentsByFaculty);

// Delete one assignment (by _id)
router.delete("/:id", deleteAssignment);

// Student fetches assignments
router.get("/:regNo", getAssignments);

module.exports = router;
