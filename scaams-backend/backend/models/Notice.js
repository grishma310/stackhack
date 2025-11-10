// backend/models/Notice.js
const mongoose = require("mongoose");

const noticeSchema = new mongoose.Schema(
  {
    // Who & what
    title: { type: String, required: true },
    message: { type: String, required: true },
    issuedBy: { type: String, default: "Faculty" }, // not required to prevent validation failures
    type: { type: String, default: "General" },     // e.g., "Academic", "Event"

    // Targeting
    target: {
      type: String,
      enum: ["all", "class", "student"],
      default: "class",
    },

    // Class-targeted
    department: { type: String }, // e.g., "CSE"
    year: { type: String },       // "1" | "2" | "3" | "4"
    section: { type: String },    // e.g., "B"

    // Per-student targeting
    regNo: { type: String },      // when target === "student"

    // Optional scope (not used by code paths, but harmless if sent)
    scope: { type: String, default: "targeted" },

    // Dates: keep both for compatibility with your existing getters
    date: { type: Date, default: Date.now },        // your student getter sorts by this
    dateIssued: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Notice", noticeSchema);
