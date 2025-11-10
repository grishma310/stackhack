const express = require("express");
const {
  createNotice,
  getStudentNotices,
  getFacultyNotices,
  deleteNotice,
  pingNotice, // keep or ignore, doesn't matter
} = require("../controllers/noticeController");

const router = express.Router();

// test (optional)
router.get("/_test", pingNotice);

// Faculty history (by issuedBy name)
router.get("/faculty/:issuedBy", getFacultyNotices);

// Create notice
router.post("/create", createNotice);

// Delete notice by ID
router.delete("/:id", deleteNotice);

// Student fetch
router.get("/:regNo", getStudentNotices);

module.exports = router;
