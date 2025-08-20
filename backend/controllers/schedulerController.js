const pool = require("../config/db"); // PostgreSQL pool
const sendEmail = require("../utils/sendEmail"); // email utility

// Save table
const saveTable = async (req, res) => {
  const { code, tableData, email } = req.body;

  try {
    // Save table in DB (stringify JSON)
    await pool.query(
      `INSERT INTO scheduler_tables (code, table_data) 
       VALUES ($1, $2) 
       ON CONFLICT (code) DO NOTHING`,
      [code, JSON.stringify(tableData)]
    );

    // Send email if provided
    if (email) {
      await sendEmail(email, "Your Scheduler Code", `Your code: ${code}`);
    }

    res.json({ success: true, code });
  } catch (err) {
    console.error("Save table error:", err);
    res.status(500).json({ error: "Failed to save table" });
  }
};

// Load table
const loadTable = async (req, res) => {
  const { code } = req.body;

  try {
    const result = await pool.query(
      "SELECT table_data FROM scheduler_tables WHERE code = $1",
      [code]
    );

    if (result.rows.length === 0)
      return res.status(404).json({ error: "Code not found" });

    res.json({ tableData: result.rows[0].table_data });
  } catch (err) {
    console.error("Load table error:", err);
    res.status(500).json({ error: "Failed to load table" });
  }
};

// Delete table
const deleteTable = async (req, res) => {
  const { code } = req.body;

  try {
    await pool.query("DELETE FROM scheduler_tables WHERE code = $1", [code]);
    res.json({ success: true });
  } catch (err) {
    console.error("Delete table error:", err);
    res.status(500).json({ error: "Failed to delete table" });
  }
};

module.exports = { saveTable, loadTable, deleteTable };
