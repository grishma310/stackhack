const Assignment = require("../models/Assignment");
const User = require("../models/User");

// Faculty posts an assignment
exports.createAssignment = async (req, res) => {
  try {
    const { title, description, subject, facultyName, department, year, section, dueDate } = req.body;

    const newAssignment = await Assignment.create({
      title,
      description,
      subject,
      facultyName,
      department,
      year,
      section,
      dueDate
    });

    res.status(201).json({ message: "Assignment posted successfully", assignment: newAssignment });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
};

// Students fetch relevant assignments
exports.getAssignments = async (req, res) => {
  try {
    const { regNo } = req.params;
    const student = await User.findOne({ regNo, role: "student" });

    if (!student) return res.status(404).json({ message: "Student not found" });

    const assignments = await Assignment.find({
      department: student.department,
      year: student.year,
      section: student.section
    }).sort({ datePosted: -1 });

    if (assignments.length === 0)
      return res.status(404).json({ message: "No assignments found" });

    res.json(assignments);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
// List assignments created by a specific faculty (by name)
exports.getAssignmentsByFaculty = async (req, res) => {
  try {
    const { facultyName } = req.params;
    const items = await Assignment.find({ facultyName })
      .sort({ datePosted: -1 }); // newest first
    res.json(items);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to fetch faculty assignments" });
  }
};
// List assignments created by a specific faculty (by name exact match, case-insensitive)
exports.getAssignmentsByFaculty = async (req, res) => {
  try {
    const { facultyName } = req.params;
    const assignments = await Assignment.find({
      facultyName: new RegExp(`^${facultyName}$`, "i"),
    }).sort({ datePosted: -1, createdAt: -1 });

    return res.json(assignments || []);
  } catch (err) {
    console.error("getAssignmentsByFaculty error:", err);
    res.status(500).json({ error: "Failed to load faculty assignments" });
  }
};

// Delete assignment by ID
exports.deleteAssignment = async (req, res) => {
  try {
    const { id } = req.params;
    const deleted = await Assignment.findByIdAndDelete(id);
    if (!deleted) return res.status(404).json({ error: "Assignment not found" });
    return res.json({ message: "Assignment deleted" });
  } catch (err) {
    console.error("deleteAssignment error:", err);
    res.status(500).json({ error: "Failed to delete assignment" });
  }
};

