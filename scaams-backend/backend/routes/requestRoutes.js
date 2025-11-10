const express = require("express");
const { createRequest } = require("../controllers/requestController");

const router = express.Router();

// Student submits attendance correction request
router.post("/create", createRequest);

module.exports = router;
