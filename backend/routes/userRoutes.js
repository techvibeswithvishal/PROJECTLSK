import express from "express";
import User from "../models/User.js";

const router = express.Router();

// -------------------- Get all custom modes for a user --------------------
router.get("/:uid/modes", async (req, res) => {
  try {
    const user = await User.findOne({ uid: req.params.uid });
    if (!user) return res.json([]);
    res.json(user.customModes);
  } catch (error) {
    console.error("Error fetching modes:", error);
    res.status(500).json({ success: false, message: error.message });
  }
});

// -------------------- Add a new custom mode --------------------
router.post("/:uid/modes", async (req, res) => {
  const { title, description, link } = req.body;
  try {
    let user = await User.findOne({ uid: req.params.uid });

    // Auto-create user if not exists
    if (!user) {
      user = await User.create({
        uid: req.params.uid,
        name: "Unknown",
        email: `${req.params.uid}@example.com`,
        photo: "",
        customModes: [],
      });
    }

    user.customModes.push({ title, description, link });
    await user.save();

    res.json(user.customModes);
  } catch (error) {
    console.error("Error adding mode:", error);
    res.status(500).json({ success: false, message: error.message });
  }
});

// -------------------- Update custom mode --------------------
router.put("/:uid/modes/:modeId", async (req, res) => {
  const { title, description, link } = req.body;
  try {
    const user = await User.findOne({ uid: req.params.uid });
    if (!user) return res.status(404).json({ success: false, message: "User not found" });

    const mode = user.customModes.id(req.params.modeId);
    if (!mode) return res.status(404).json({ success: false, message: "Mode not found" });

    mode.title = title;
    mode.description = description;
    mode.link = link;

    await user.save();
    res.json(user.customModes);
  } catch (error) {
    console.error("Error updating mode:", error);
    res.status(500).json({ success: false, message: error.message });
  }
});

// -------------------- Delete custom mode --------------------
router.delete("/:uid/modes/:modeId", async (req, res) => {
  try {
    const { uid, modeId } = req.params;
    const user = await User.findOne({ uid });

    if (!user)
      return res.status(404).json({ success: false, message: "User not found" });

    const modeExists = user.customModes.some(
      (mode) => mode._id.toString() === modeId
    );
    if (!modeExists)
      return res.status(404).json({ success: false, message: "Mode not found" });

    user.customModes = user.customModes.filter(
      (mode) => mode._id.toString() !== modeId
    );

    await user.save();

    res.json({
      success: true,
      message: "Mode deleted successfully",
      customModes: user.customModes,
    });
  } catch (error) {
    console.error("Error deleting mode:", error);
    res.status(500).json({ success: false, message: error.message });
  }
});






export default router;
