const Request = require("../models/Request");

exports.createRequest = async (req, res) => {
  try {
    const { regNo, subject, date, reason, facultyId } = req.body;

    const existing = await Request.findOne({ regNo, subject, date });
    if (existing)
      return res.status(400).json({ message: "Request already submitted." });

    const newRequest = new Request({
      regNo,
      subject,
      date,
      reason,
      facultyId,
      status: "pending"
    });

    await newRequest.save();
    res.status(201).json({ message: "Request submitted successfully." });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
