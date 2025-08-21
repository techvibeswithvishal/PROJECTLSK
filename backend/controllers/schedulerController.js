// controllers/schedulerController.js
const pool = require("../config/db");
const sendEmail = require("../utils/sendEmail");

// Save Table
const saveTable = async (req, res) => {
  const { code, tableData, email } = req.body;
  if (!code || !tableData) return res.status(400).json({ error: "Missing code or tableData" });

  try {
    await pool.query(
      `INSERT INTO scheduler_tables (code, table_data)
       VALUES ($1, $2)
       ON CONFLICT (code) DO NOTHING`,
      [code, JSON.stringify(tableData)]
    );

    // Email sending wrapped in try-catch
    if (email) {
      try {
        await sendEmail(email, "Your Scheduler Code", `Your code: ${code}`);
      } catch (err) {
        console.error("Email send failed:", err);
      }
    }

    res.json({ success: true, code });
  } catch (err) {
    console.error("Save table error:", err);
    res.status(500).json({ error: "Failed to save table" });
  }
};

// Load Table
const loadTable = async (req, res) => {
  const { code } = req.body;
  if (!code) return res.status(400).json({ error: "Missing code" });

  try {
    const result = await pool.query(
      "SELECT table_data FROM scheduler_tables WHERE code = $1",
      [code]
    );

    if (result.rows.length === 0) return res.status(404).json({ error: "Code not found" });

    const tableData = typeof result.rows[0].table_data === "string"
      ? JSON.parse(result.rows[0].table_data)
      : result.rows[0].table_data;

    res.json({ tableData });
  } catch (err) {
    console.error("Load table error:", err);
    res.status(500).json({ error: "Failed to load table" });
  }
};

// Delete Table
const deleteTable = async (req, res) => {
  const { code } = req.body;
  if (!code) return res.status(400).json({ error: "Missing code" });

  try {
    await pool.query("DELETE FROM scheduler_tables WHERE code = $1", [code]);
    res.json({ success: true });
  } catch (err) {
    console.error("Delete table error:", err);
    res.status(500).json({ error: "Failed to delete table" });
  }
};

module.exports = { saveTable, loadTable, deleteTable };
