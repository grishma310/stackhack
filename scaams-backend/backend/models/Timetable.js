const mongoose = require("mongoose");

const timetableSchema = new mongoose.Schema({
  department: { type: String, required: true },
  year: { type: String, required: true },
  section: { type: String, required: true },
  day: { type: String, required: true },
  classes: [
    {
      subject: { type: String, required: true },
      facultyName: { type: String, required: true },
      room: { type: String, required: true },
      startTime: { type: String, required: true },
      endTime: { type: String, required: true }
    }
  ]
});

// ✅ This line actually registers the model with Mongoose
module.exports = mongoose.model("Timetable", timetableSchema);
