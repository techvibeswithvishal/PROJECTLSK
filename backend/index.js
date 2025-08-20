const express = require("express");
const cors = require("cors");
const dotenv = require("dotenv");

const messageRoutes = require("./routes/messageRoutes");
const emailRoutes = require("./routes/emailRoutes");
const schedulerRoutes = require("./routes/schedulerRoutes");
const errorHandler = require("./middleware/errorHandler");
const db = require("./config/db"); // connect to PostgreSQL

dotenv.config(); // load environment variables first

const app = express(); // create app BEFORE using routes
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors({
    origin: ["http://localhost:5173", "http://localhost:3000"], // allow both Vite & React ports
    methods: ['GET','POST','PUT','DELETE'],
    credentials: true, // if you use cookies or auth
}));
app.use(express.json()); // parse JSON body

// Routes
app.use("/api/messages", messageRoutes);
app.use("/api/email", emailRoutes);
app.use("/api/scheduler", schedulerRoutes);

// Test route
app.get("/", (req, res) => {
    res.send("🚀 Backend running: Text-to-Text, Voice-to-Voice & Scheduler API");
});

// Global Error Handler
app.use(errorHandler);

// Start server
app.listen(PORT, () => {
    console.log(`✅ Server running on http://localhost:${PORT}`);
});
