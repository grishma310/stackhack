const mongoose = require("mongoose");

const assignmentSchema = new mongoose.Schema(
  {
    title: { type: String, required: true },
    description: { type: String },
    subject: { type: String, required: true },
    facultyName: { type: String, required: true },
    department: { type: String, required: true },
    year: { type: String, required: true },
    section: { type: String, required: true },
    dueDate: { type: Date, required: true },
    datePosted: { type: Date, default: Date.now }
  },
  { timestamps: true }
);

module.exports = mongoose.model("Assignment", assignmentSchema);
