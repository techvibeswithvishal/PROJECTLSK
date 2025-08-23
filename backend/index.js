const express = require("express");
const cors = require("cors");
const dotenv = require("dotenv");
const path = require("path"); // <-- needed for sendFile

const messageRoutes = require("./routes/messageRoutes");
const newmessageRoutes = require("./routes/newMessageRoutes");
const emailRoutes = require("./routes/emailRoutes");
const schedulerRoutes = require("./routes/schedulerRoutes");
const errorHandler = require("./middleware/errorHandler");
const db = require("./config/db"); // connect to PostgreSQL

dotenv.config(); // load environment variables first

const app = express();
const PORT = process.env.PORT || 5000;

// ✅ Middleware
app.use(cors({
    origin: ["http://localhost:5173", "http://localhost:3000", "https://projectlsk.vercel.app"],
    methods: ['GET','POST','PUT','DELETE'],
    credentials: true,
}));

app.use(express.json());

// ✅ API Routes
app.use("/api/messages", messageRoutes);
app.use("/api/newmessages", newmessageRoutes);
app.use("/api/email", emailRoutes);
app.use("/api/scheduler", schedulerRoutes);

// ✅ Serve newexample.json to frontend
app.get("/api/newexample", (req, res) => {
    res.sendFile(path.join(__dirname, "public", "newexample.json"));
});

// ✅ Default route
app.get("/", (req, res) => {
    res.send("🚀 Backend running: Text-to-Text, Voice-to-Voice & Scheduler API");
});

// ✅ Error Handler
app.use(errorHandler);

// ✅ Start Server
app.listen(PORT, () => {
    console.log(`✅ Server running on port ${PORT}`);
});
