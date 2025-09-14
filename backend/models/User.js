import mongoose from "mongoose";

const modeSchema = new mongoose.Schema({
  title: String,
  description: String,
  link: String,
});

const userSchema = new mongoose.Schema({
  uid: { type: String, required: true, unique: true }, // Firebase UID
  name: String,
  email: { type: String, required: true, unique: true },
  photo: String,
  customModes: [modeSchema],
});

export default mongoose.model("User", userSchema);
