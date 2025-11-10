const mongoose = require("mongoose");

const resourceSchema = new mongoose.Schema(
  {
    title: String,
    description: String,
    subject: String,
    facultyName: String,
    department: String,
    year: String,
    section: String,

    fileName: String,
    originalName: String,
    mimeType: String,
    size: Number,
    fileUrl: String,
  },
  { timestamps: true }
);

module.exports = mongoose.model("Resource", resourceSchema);
