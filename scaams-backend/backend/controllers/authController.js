const User = require("../models/User"); // Import User model

// ---------------- REGISTER ----------------
exports.registerUser = async (req, res) => {

  try {
    console.log("Login Request Body:", req.body);

    const {
      name,
      email,
      password,
      role,
      department,
      year,
      section,
      regNo,
      facultyId,
    } = req.body;

    // Basic validation
    if (!name || !password || !role) {
      return res
        .status(400)
        .json({ message: "Please provide name, password, and role." });
    }

    // Check if user already exists (by any unique identifier)
    const existingUser = await User.findOne({
      $or: [
        { email: email || null },
        { regNo: regNo || null },
        { facultyId: facultyId || null },
      ],
    });

    if (existingUser) {
      return res.status(400).json({ message: "User already exists." });
    }

    // Create new user
    const newUser = new User({
      name,
      email,
      password, // plain text for now
      role,
      department,
      year,
      section,
      regNo,
      facultyId,
    });

    await newUser.save();

    return res.status(201).json({
      message: "User registered successfully.",
      user: {
        id: newUser._id,
        name: newUser.name,
        email: newUser.email,
        role: newUser.role,
        department: newUser.department,
        year: newUser.year,
        section: newUser.section,
        regNo: newUser.regNo,
        facultyId: newUser.facultyId,
      },
    });
  } catch (err) {
    console.error("Error registering user:", err);
    return res
      .status(500)
      .json({ message: "Server error during registration." });
  }
};

// ---------------- LOGIN ----------------
exports.loginUser = async (req, res) => {
  try {
    const { email, password } = req.body;

    // Basic field validation
    if (!email || !password) {
      return res
        .status(400)
        .json({ message: "Email / RegNo / Faculty ID and password are required." });
    }

    // Find user by email, regNo, or facultyId
    const user = await User.findOne({
      $or: [
        { email: email },
        { regNo: email },
        { facultyId: email },
      ],
    });

    if (!user) {
      return res.status(401).json({ message: "Invalid credentials." });
    }

    // Compare plain text password
    if (user.password !== password) {
      return res.status(401).json({ message: "Invalid credentials." });
    }

    // ✅ Successful login
    return res.status(200).json({
      message: "Login successful.",
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        department: user.department,
        year: user.year,
        section: user.section,
        regNo: user.regNo,
        facultyId: user.facultyId,
      },
    });
  } catch (err) {
    console.error("Error logging in:", err);
    return res.status(500).json({ message: "Server error during login." });
  }
};
