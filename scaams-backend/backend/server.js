const express = require("express");
const cors = require("cors");
const dotenv = require("dotenv");

// Load environment variables
dotenv.config();

// Import database connection
const connectDB = require("./config/db");

// Import routes
const authRoutes = require("./routes/authRoutes");
const attendanceRoutes = require("./routes/attendanceRoutes");
const timetableRoutes = require("./routes/timetableRoutes");
const noticeRoutes = require("./routes/noticeRoutes");
const assignmentRoutes = require("./routes/assignmentRoutes");
const requestRoutes = require("./routes/requestRoutes");
const facultyRoutes = require("./routes/facultyRoutes");
const resourceRoutes = require("./routes/resourceRoutes");
const classSessionRoutes = require("./routes/classSessionRoutes");

const app = express();

/* ----------------------- FIXED CORS ----------------------- */
// Allow frontend (localhost:3000) to connect to backend (localhost:5000)
app.use(
  cors({
    origin: "*", // ✅ open for all origins during development
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"],
  })
);
/* ---------------------------------------------------------- */

// Middleware
app.use(express.json());

// Serve uploaded files publicly
app.use("/uploads", express.static("uploads"));

// Connect to MongoDB
connectDB();

/* ---------------------- DEBUG LOGGER ---------------------- */
// Logs every incoming request (helps debugging)
app.use((req, res, next) => {
  console.log("Incoming request:", req.method, req.url);
  next();
});
/* ---------------------------------------------------------- */

// API Routes
app.use("/api/auth", authRoutes);
app.use("/api/attendance", attendanceRoutes);
app.use("/api/timetable", timetableRoutes);
app.use("/api/notices", noticeRoutes);
app.use("/api/assignments", assignmentRoutes);
app.use("/api/requests", requestRoutes);
app.use("/api/faculty", facultyRoutes);
app.use("/api/resources", resourceRoutes);
app.use("/api/class-sessions", classSessionRoutes);

// Basic test route
app.get("/", (req, res) => {
  res.send("✅ SCAAMS Backend Running Successfully");
});

// Start server
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`✅ Server running on port ${PORT}`));
