// backend/controllers/noticeController.js
const Notice = require("../models/Notice");
const User = require("../models/User");

const norm = {
  dept: (v) => (v ? String(v).trim().toUpperCase() : undefined),
  sec:  (v) => (v ? String(v).trim().toUpperCase() : undefined),
  year: (v) => (v !== undefined ? String(v).trim() : undefined),
};

// GET /api/notices/_test
exports.pingNotice = async (_req, res) => {
  res.json({ ok: true, route: "/api/notices", hint: "POST /api/notices/create" });
};

/**
 * POST /api/notices/create
 * Body:
 *  - Global:       { title, message, issuedBy?, target: "all" }
 *  - Per-student:  { title, message, issuedBy?, regNos: ["231FA04G01", ...] }
 *  - Class-level:  { title, message, issuedBy?, department, year, section }
 */
exports.createNotice = async (req, res) => {
  try {
    let {
      title,
      message,
      issuedBy,
      department,
      year,
      section,
      regNos,
      target,             // optional: "all"
      type = "General",
      scope = "targeted",
    } = req.body;

    if (!title || !message) {
      return res.status(400).json({ error: "Title and message are required." });
    }

    // GLOBAL
    if (target === "all") {
      const doc = await Notice.create({
        title,
        message,
        issuedBy: issuedBy || "Faculty",
        target: "all",
        type,
        scope,
        date: new Date(),
        dateIssued: new Date(),
      });
      return res.status(201).json({ message: "Global notice created", notice: doc });
    }

    // PER-STUDENT (regNos array)
    if (Array.isArray(regNos) && regNos.filter(Boolean).length > 0) {
      const clean = regNos.map((r) => String(r).trim()).filter(Boolean);
      const docs = clean.map((regNo) => ({
        title,
        message,
        issuedBy: issuedBy || "Faculty",
        target: "student",
        regNo,
        type,
        scope,
        date: new Date(),
        dateIssued: new Date(),
      }));
      const result = await Notice.insertMany(docs);
      return res.status(201).json({ message: "Notices created", count: result.length });
    }

    // CLASS-LEVEL
    department = norm.dept(department);
    year = norm.year(year);
    section = norm.sec(section);

    if (!department || !year || !section) {
      return res
        .status(400)
        .json({ error: "Provide regNos[] OR department+year+section (or target='all')." });
    }

    const doc = await Notice.create({
      title,
      message,
      issuedBy: issuedBy || "Faculty",
      target: "class",
      department,
      year,
      section,
      type,
      scope,
      date: new Date(),
      dateIssued: new Date(),
    });

    return res.status(201).json({ message: "Notice created", notice: doc });
  } catch (err) {
    // Surface useful info to frontend
    const reason =
      err?.errors
        ? Object.values(err.errors).map((e) => e.message).join("; ")
        : err?.message || "Failed to create notice";
    console.error("createNotice error:", reason);
    return res.status(500).json({ error: reason });
  }
};

/**
 * GET /api/notices/:regNo
 * Returns notices for a student (global | direct | class | legacy class).
 */
exports.getStudentNotices = async (req, res) => {
  try {
    const { regNo } = req.params;

    const student = await User.findOne({ regNo, role: "student" })
      .select("department year section regNo")
      .lean();
    if (!student) return res.status(404).json({ message: "Student not found" });

    const dept = norm.dept(student.department);
    const yr   = norm.year(student.year);
    const sec  = norm.sec(student.section);

    const or = [
      { target: "all" },
      { target: "student", regNo },
      {
        target: "class",
        department: new RegExp(`^${dept}$`, "i"),
        year: { $in: [yr, String(Number(yr))] },
        section: new RegExp(`^${sec}$`, "i"),
      },
      // legacy (no target)
      {
        department: new RegExp(`^${dept}$`, "i"),
        year: { $in: [yr, String(Number(yr))] },
        section: new RegExp(`^${sec}$`, "i"),
      },
    ];

    const notices = await Notice.find({ $or: or }).sort({ date: -1, createdAt: -1 });
    return res.json(notices || []);
  } catch (err) {
    console.error("getStudentNotices error:", err);
    return res.status(500).json({ error: err.message });
  }
};
// Faculty list (by issuedBy name)
exports.getFacultyNotices = async (req, res) => {
  try {
    const { issuedBy } = req.params;
    const notices = await Notice.find({
      issuedBy: new RegExp(`^${issuedBy}$`, "i"),
    }).sort({ date: -1, createdAt: -1 });
    return res.json(notices || []);
  } catch (err) {
    console.error("getFacultyNotices error:", err);
    return res.status(500).json({ error: "Failed to load faculty notices" });
  }
};

// Delete one notice
exports.deleteNotice = async (req, res) => {
  try {
    const { id } = req.params;
    const deleted = await Notice.findByIdAndDelete(id);
    if (!deleted) return res.status(404).json({ error: "Notice not found" });
    return res.json({ message: "Notice deleted" });
  } catch (err) {
    console.error("deleteNotice error:", err);
    return res.status(500).json({ error: "Failed to delete notice" });
  }
};

