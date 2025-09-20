const { Pool } = require("pg");
require("dotenv").config();

// Use DATABASE_URL if available, otherwise fallback to individual variables
const connectionConfig = process.env.DATABASE_URL || {
  host: process.env.DB_HOST,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  port: Number(process.env.DB_PORT) || 5432,
  ssl: process.env.NODE_ENV === "production" ? { rejectUnauthorized: false } : false,
};

const pool = new Pool(connectionConfig);

// Ensure scheduler_tables exists
(async () => {
  try {
    await pool.query(`
      CREATE TABLE IF NOT EXISTS scheduler_tables (
        code TEXT PRIMARY KEY,
        table_data JSONB NOT NULL
      )
    `);
    console.log("✅ scheduler_tables ensured in DB");
  } catch (err) {
    console.error("❌ Failed to ensure scheduler_tables", err);
  }
})();

// Event listeners
pool.on("connect", () => console.log("✅ Connected to PostgreSQL Database"));
pool.on("error", (err) => {
  console.error("❌ Unexpected PostgreSQL error", err);
  process.exit(-1);
});

module.exports = pool;
