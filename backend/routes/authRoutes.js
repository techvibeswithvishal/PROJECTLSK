import express from "express";
import { registerOrLogin } from "../controllers/authController.js";

const router = express.Router();

router.post("/google", registerOrLogin);

export default router;
