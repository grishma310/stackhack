const mongoose = require("mongoose");

const classSessionSchema = new mongoose.Schema({
  facultyName: { type: String, required: true },
  subject: { type: String, required: true },

  department: { type: String, required: true },
  year: { type: String, required: true },
  section: { type: String, required: true },

  date: { type: String, required: true }, // e.g. “2025-02-12”
  period: { type: String, required: true }, // “1”, “2”, “3” OR “09:00–10:00”

  students: [
    {
      regNo: String,
      name: String,
      status: { type: String, enum: ["Present", "Absent"], default: "Absent" },
    },
  ],

  markedAt: { type: Date, default: Date.now },
});

module.exports = mongoose.model("ClassSession", classSessionSchema);
