import User from "../models/User.js";

export const registerOrLogin = async (req, res) => {
  try {
    const { uid, name, email, photo } = req.body;

    let user = await User.findOne({ uid });

    if (!user) {
      user = await User.create({ uid, name, email, photo, customModes: [] });
    }

    res.json({ success: true, user });
  } catch (error) {
    console.error("Auth Error:", error);
    res.status(500).json({ success: false, error: error.message });
  }
};
