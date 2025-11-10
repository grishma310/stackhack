// backend/routes/resourceRoutes.js
const express = require("express");
const multer = require("multer");
const path = require("path");

const {
  uploadResource,
  listFacultyResources,
  deleteResource,
  getStudentResources, // <-- Added this import
} = require("../controllers/resourceController");

const router = express.Router();

// ---------- Multer config ----------
const storage = multer.diskStorage({
  destination: (req, file, cb) =>
    cb(null, path.join(__dirname, "..", "uploads")),
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname);
    const base = path
      .basename(file.originalname, ext)
      .replace(/[^\w\-]+/g, "_");
    cb(null, `${Date.now()}_${base}${ext}`);
  },
});

const ALLOWED_MIME = new Set([
  "application/pdf",
  "application/vnd.ms-powerpoint",
  "application/vnd.openxmlformats-officedocument.presentationml.presentation",
]);

const fileFilter = (req, file, cb) => {
  if (ALLOWED_MIME.has(file.mimetype)) return cb(null, true);
  cb(new Error("Only PDF, PPT, or PPTX files are allowed."));
};

const upload = multer({
  storage,
  fileFilter,
  limits: { fileSize: 20 * 1024 * 1024 }, // 20 MB
});

// ---------- Routes ----------

// history for a faculty
router.get("/faculty/:facultyName", listFacultyResources);

// student-visible resources <-- Added this new route
router.get("/student/:regNo", getStudentResources);

// upload file
router.post("/upload", upload.single("file"), uploadResource);

// delete a resource by id
router.delete("/:id", deleteResource);

// optional quick test
router.get("/_test", (req, res) => res.json({ ok: true }));

// multer/router-level error handler
router.use((err, _req, res, next) => {
  if (err) return res.status(400).json({ error: err.message || "Upload error" });
  next();
});

module.exports = router;