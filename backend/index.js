const express = require("express");
const cors = require("cors");
const dotenv = require("dotenv");

const messageRoutes = require("./routes/messageRoutes");
const emailRoutes = require("./routes/emailRoutes");
const schedulerRoutes = require("./routes/schedulerRoutes");
const errorHandler = require("./middleware/errorHandler");
const db = require("./config/db"); // connect to PostgreSQL

dotenv.config(); // load environment variables first

const app = express();
const PORT = process.env.PORT || 5000;

// ✅ Middleware
app.use(cors({
    origin: [
        "http://localhost:5173",    
        "https://projectlsk.vercel.app/",    
        process.env.FRONTEND_URL    
    ],
    methods: ["GET", "POST", "PUT", "DELETE"],
    credentials: true,
}));

app.use(express.json());


app.use("/api/messages", messageRoutes);
app.use("/api/email", emailRoutes);
app.use("/api/scheduler", schedulerRoutes);


app.get("/", (req, res) => {
    res.send("🚀 Backend running: Text-to-Text, Voice-to-Voice & Scheduler API");
});


app.use(errorHandler);


app.listen(PORT, () => {
    console.log(`✅ Server running on port ${PORT}`);
});
