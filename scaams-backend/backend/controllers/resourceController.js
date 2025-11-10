// backend/controllers/resourceController.js
const path = require("path");
const fs = require("fs");
const Resource = require("../models/Resource");

/**
 * POST /api/resources/upload
 * FormData fields:
 *  - file (pdf/ppt/pptx)
 *  - title, subject, facultyName, department, year, section
 *  - description (optional)
 */
exports.uploadResource = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: "No file uploaded." });
    }

    const {
      title,
      description = "",
      subject,
      facultyName,
      department,
      year,
      section,
    } = req.body;

    if (!title || !subject || !facultyName || !department || !year || !section) {
      return res.status(400).json({ error: "Missing required fields." });
    }

    const fileUrl = `${req.protocol}://${req.get("host")}/uploads/${req.file.filename}`;

    const doc = await Resource.create({
      title,
      description,
      subject,
      facultyName,
      department,
      year: String(year),
      section,
      fileName: req.file.filename,
      originalName: req.file.originalname,
      mimeType: req.file.mimetype,
      size: req.file.size,
      fileUrl,
    });

    return res.status(201).json({ message: "Resource uploaded", resource: doc });
  } catch (err) {
    console.error("uploadResource error:", err);
    return res.status(500).json({ error: "Failed to upload resource" });
  }
};

/**
 * GET /api/resources/faculty/:facultyName
 * List resources uploaded by a faculty (case-insensitive match on name)
 */
exports.listFacultyResources = async (req, res) => {
  try {
    const { facultyName } = req.params;
    const docs = await Resource.find({
      facultyName: new RegExp(`^${facultyName}$`, "i"),
    }).sort({ createdAt: -1 });
    return res.json(docs || []);
  } catch (err) {
    console.error("listFacultyResources error:", err);
    return res.status(500).json({ error: "Failed to load resources" });
  }
};

/**
 * DELETE /api/resources/:id
 * Deletes the DB doc and tries to unlink the file from disk.
 */
exports.deleteResource = async (req, res) => {
  try {
    const { id } = req.params;
    const doc = await Resource.findByIdAndDelete(id);
    if (!doc) return res.status(404).json({ error: "Resource not found" });

    if (doc.fileName) {
      const filePath = path.join(__dirname, "..", "uploads", doc.fileName);
      fs.unlink(filePath, () => {}); // ignore unlink errors
    }

    return res.json({ message: "Resource deleted" });
  } catch (err) {
    console.error("deleteResource error:", err);
    return res.status(500).json({ error: "Failed to delete resource" });
  }
};
// Get resources visible to a student by regNo (match dept/year/section)
const User = require("../models/User");

exports.getStudentResources = async (req, res) => {
  try {
    const { regNo } = req.params;

    const student = await User.findOne({ regNo, role: "student" })
      .select("department year section")
      .lean();

    if (!student) {
      return res.status(404).json({ error: "Student not found" });
    }

    const docs = await Resource.find({
      department: new RegExp(`^${student.department}$`, "i"),
      year: String(student.year),
      section: new RegExp(`^${student.section}$`, "i"),
    })
      .sort({ createdAt: -1 })
      .lean();

    return res.json(docs || []);
  } catch (err) {
    console.error("getStudentResources error:", err);
    return res.status(500).json({ error: "Failed to load resources" });
  }
};
