// config/db.js
const { Pool } = require("pg");

const pool = new Pool({
  host: process.env.DB_HOST,       // Render DB host
  user: process.env.DB_USER,       // Render DB username
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  port: process.env.DB_PORT || 5432,
  ssl: { rejectUnauthorized: false } // Required for Render PostgreSQL
});

pool.on("connect", () => {
  console.log("✅ Connected to PostgreSQL DB");
});

module.exports = pool;
