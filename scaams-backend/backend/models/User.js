const mongoose = require("mongoose");

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },

    role: {
      type: String,
      required: true,
      enum: ["student", "faculty", "admin"],
    },

    // Login Identifiers
    regNo: {
      type: String,
      trim: true,
      sparse: true,
      unique: false, // relaxed for now
    },

    facultyId: {
      type: String,
      trim: true,
      sparse: true,
      unique: false, // relaxed
    },

    email: {
      type: String,
      lowercase: true,
      trim: true,
      sparse: true,
      unique: false, // relaxed
    },

    // Password (plain for now)
    password: {
      type: String,
      required: true,
      trim: true,
      minlength: 4, // relaxed password rule
    },

    department: { type: String, trim: true },
    year: { type: String, trim: true },
    section: { type: String, trim: true },

    gridValues: {
      type: Map,
      of: String,
      default: undefined,
    },
  },
  { timestamps: true }
);

// ✅ Optional pre-save hook removed for now — keeps registration flexible
module.exports = mongoose.model("User", userSchema);
