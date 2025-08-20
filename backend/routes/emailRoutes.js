const express = require("express");
const router = express.Router();
const sendEmail = require("../utils/sendEmail");

// POST /api/email
router.post("/", async (req, res) => {
  const { email, code } = req.body;
  if (!email || !code) return res.status(400).json({ error: "Email and code required" });

  try {
    await sendEmail(
      email,
      "Your Scheduler Code",
      `Hi! Your saved scheduler code is: ${code}`
    );
    res.json({ success: true, message: "Email sent successfully" });
  } catch (err) {
    res.status(500).json({ error: "Failed to send email" });
  }
});

module.exports = router;
