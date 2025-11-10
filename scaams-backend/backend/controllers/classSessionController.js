const dayjs = require("dayjs");
const ClassSession = require("../models/ClassSession");
const User = require("../models/User");
const Notice = require("../models/Notice"); // must have regNo (String) field
const Attendance = require("../models/Attendance"); // must support { regNo, subject, date, status, period, ... }

/**
 * POST /api/class-sessions/create
 * Body: { facultyName, subject, department, year, section, period, date? }
 * Seeds "students" from users in that class as Absent by default.
 */
exports.createSession = async (req, res) => {
  try {
    const {
      facultyName,
      subject,
      department,
      year,
      section,
      period,
      date,
    } = req.body;

    if (!facultyName || !subject || !department || !year || !section || !period) {
      return res.status(400).json({ error: "Missing required fields to create session." });
    }

    const sessionDate = date ? String(date).slice(0, 10) : dayjs().format("YYYY-MM-DD");

    // Avoid duplicates: one session per (date, period, dept, year, section, subject, faculty)
    const existing = await ClassSession.findOne({
      facultyName,
      subject,
      department,
      year,
      section,
      period,
      date: sessionDate,
    });
    if (existing) {
      return res.status(200).json({ message: "Session already exists", session: existing });
    }

    // Case-insensitive student lookup, year flexible
    const dept = String(department).trim();
    const yr = String(year).trim();
    const sec = String(section).trim();
    const students = await User.find({
      role: "student",
      department: new RegExp(`^${dept}$`, "i"),
      year: { $in: [yr, String(Number(yr))] },
      section: new RegExp(`^${sec}$`, "i"),
    })
      .select("regNo name")
      .lean();

    const seeded = students.map((s) => ({
      regNo: s.regNo,
      name: s.name || s.regNo,
      status: "Absent", // default; checkboxes will mark Present
    }));

    const session = await ClassSession.create({
      facultyName,
      subject,
      department,
      year,
      section,
      period,
      date: sessionDate,
      students: seeded,
    });

    return res.status(201).json({ message: "Session created", session });
  } catch (err) {
    console.error("createSession error:", err);
    return res.status(500).json({ error: "Failed to create session" });
  }
};

/**
 * GET /api/class-sessions/faculty/:facultyName/today
 */
exports.getTodaySessionsForFaculty = async (req, res) => {
  try {
    const { facultyName } = req.params;
    const { subject, department, year, section } = req.query;

    const today = dayjs().format("YYYY-MM-DD");
    const q = { facultyName, date: today };
    if (subject) q.subject = subject;
    if (department) q.department = department;
    if (year) q.year = year;
    if (section) q.section = section;

    const sessions = await ClassSession.find(q).sort({ period: 1, createdAt: -1 });
    return res.json(sessions);
  } catch (err) {
    console.error("getTodaySessionsForFaculty error:", err);
    return res.status(500).json({ error: "Failed to load sessions" });
  }
};

/**
 * GET /api/class-sessions/:id
 * Load one session
 */
exports.getSessionById = async (req, res) => {
  try {
    const { id } = req.params;
    const session = await ClassSession.findById(id);
    if (!session) return res.status(404).json({ error: "Session not found" });
    return res.json(session);
  } catch (err) {
    console.error("getSessionById error:", err);
    return res.status(500).json({ error: "Failed to load session" });
  }
};

/**
 * POST /api/class-sessions/:id/submit
 * Body: { present: [regNo] }
 * Marks session students as Present/Absent based on submitted present list.
 * Then creates:
 *  - Notices for every ABSENT student
 *  - Attendance records for every ABSENT student (status: "Absent")
 */
exports.submitSession = async (req, res) => {
  try {
    const { id } = req.params;
    const { present = [] } = req.body;

    const session = await ClassSession.findById(id);
    if (!session) return res.status(404).json({ error: "Session not found" });

    const presentSet = new Set(present);
    const allRegNos = session.students.map((s) => s.regNo);
    const absent = allRegNos.filter((r) => !presentSet.has(r));

    // Apply to session
    session.students = session.students.map((s) => ({
      ...s.toObject(),
      status: presentSet.has(s.regNo) ? "Present" : "Absent",
    }));
    await session.save();

    // Build Notice docs for absentees
    const notices = absent.map((regNo) => ({
      title: "Attendance Alert",
      message: `You were marked ABSENT for ${session.subject} on ${session.date} (Period ${session.period}).`,
      issuedBy: session.facultyName,
      regNo,
      dateIssued: new Date(),
      type: "Attendance",
    }));
    if (notices.length) {
      try {
        await Notice.insertMany(notices);
      } catch (e) {
        console.warn("Notice creation skipped:", e?.message);
      }
    }

    // Upsert Attendance records for absentees ONLY
    // Student Dashboard will then show "Absent" entries
    const ops = absent.map((regNo) => ({
      updateOne: {
        filter: {
          regNo,
          subject: session.subject,
          period: session.period,
          date: new Date(session.date),
        },
        update: {
          $set: {
            regNo,
            subject: session.subject,
            status: "Absent",
            period: session.period,
            date: new Date(session.date),
            facultyName: session.facultyName,
            department: session.department,
            year: session.year,
            section: session.section,
            updatedAt: new Date(),
          },
        },
        upsert: true,
      },
    }));
    if (ops.length) {
      try {
        await Attendance.bulkWrite(ops, { ordered: false });
      } catch (e) {
        console.warn("Attendance upsert skipped:", e?.message);
      }
    }

    return res.json({ message: "Attendance submitted", session, absentCount: absent.length });
  } catch (err) {
    console.error("submitSession error:", err);
    return res.status(500).json({ error: "Failed to submit attendance" });
  }
};
