import express from "express";
import User from "../models/User.js";

const router = express.Router();

// GET single mode by modeId
router.get("/:modeId", async (req, res) => {
  try {
    const { modeId } = req.params;

    // Find the user that owns this mode
    const user = await User.findOne({ "customModes._id": modeId });
    if (!user) return res.status(404).json({ success: false, message: "Mode not found" });

    const mode = user.customModes.id(modeId);
    if (!mode) return res.status(404).json({ success: false, message: "Mode not found" });

    res.json(mode);
  } catch (error) {
    console.error("Error fetching mode:", error);
    res.status(500).json({ success: false, message: error.message });
  }
});

export default router;
