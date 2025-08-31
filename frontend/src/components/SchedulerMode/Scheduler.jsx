import React, { useState } from "react";
import axios from "axios";

// Use environment variable for backend URL
const BACKEND_URL = import.meta.env.VITE_BACKEND_URL;

function SchedulerMode() {
  const [rows, setRows] = useState(4);
  const [cols, setCols] = useState(4);
  const [tableData, setTableData] = useState([]);
  const [saveCode, setSaveCode] = useState("");
  const [loadCode, setLoadCode] = useState("");
  const [userEmail, setUserEmail] = useState("");

  // Generate initial table
  const generateTable = () => {
    let newTable = [];
    for (let r = 0; r < rows; r++) {
      let row = [];
      for (let c = 0; c < cols; c++) {
        if (r === 0 && c > 0) row.push(`Task ${c}`);
        else if (c === 0 && r > 0) row.push(`Task ${r}`);
        else row.push("");
      }
      newTable.push(row);
    }
    setTableData(newTable);
  };

  // Handle cell text changes
  const handleCellChange = (r, c, value) => {
    const updated = tableData.map((row, rowIndex) =>
      row.map((cell, colIndex) => (rowIndex === r && colIndex === c ? value : cell))
    );
    setTableData(updated);
  };

  // Download table as CSV
  const downloadCSV = () => {
    if (!tableData.length) return alert("Generate a table first!");
    let csv = tableData.map((row) => row.map((cell) => `"${cell}"`).join(","));
    let blob = new Blob([csv.join("\n")], { type: "text/csv" });
    let link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.download = "schedule.csv";
    link.click();
  };

  // Clear table and codes
  const clearTable = () => {
    setTableData([]);
    setSaveCode("");
    setLoadCode("");
  };

  // Save table to backend
  const saveTableWithCode = async () => {
    if (!tableData.length) return alert("No table to save!");
    const code = Math.random().toString(36).substring(2, 8).toUpperCase();
    try {
      await axios.post(`${BACKEND_URL}/api/scheduler/save`, { code, tableData, email: userEmail });
      setSaveCode(code);
      alert(userEmail 
        ? `Table saved and code sent to email: ${userEmail}` 
        : `Table saved successfully! Your code: ${code}`
      );
    } catch (err) {
      console.error(err);
      alert("Failed to save table on server.");
    }
  };

  // Load table from backend by code
  const loadTableByCode = async () => {
    if (!loadCode) return alert("Please enter a code!");
    try {
      const res = await axios.post(`${BACKEND_URL}/api/scheduler/load`, { code: loadCode });
      const parsed = res.data.tableData;
      setRows(parsed.length);
      setCols(parsed[0].length);
      setTableData(parsed);
    } catch (err) {
      alert("Failed to load table. Code may be invalid.");
    }
  };

  // Delete table by code
  const deleteTableByCode = async () => {
    if (!loadCode) return;
    if (window.confirm(`Delete table with code ${loadCode}?`)) {
      try {
        await axios.post(`${BACKEND_URL}/api/scheduler/delete`, { code: loadCode });
        setTableData([]);
        alert(`Table with code ${loadCode} deleted successfully.`);
      } catch (err) {
        alert("Failed to delete table.");
      }
    }
  };

  // Add row
  const addRow = () => {
    const newRow = Array(cols).fill("");
    if (!tableData.length) generateTable();
    else setTableData([...tableData, newRow]);
    setRows(rows + 1);
  };

  // Add column
  const addCol = () => {
    if (!tableData.length) generateTable();
    else {
      const updated = tableData.map((row, rIndex) => {
        if (rIndex === 0) return [...row, `Task ${cols}`];
        else return [...row, ""];
      });
      setTableData(updated);
    }
    setCols(cols + 1);
  };

  return (
    <div className="scheduler-container">
      <h2>📌 Plan your day → 🎯 Achieve your goals → 🌟 Grow every day</h2>
      <h5>
        Schedule your life and bring balance to your busy days. Plan, track, and achieve effortlessly!
        <br />
        <small style={{ color: "red" }}>
          ⚠️ Checkboxes are for marking presence and will not be saved in CSV or loaded tables.
        </small>
      </h5>

      <div className="controls">
        <label>
          Rows: <input type="number" min="2" value={rows} onChange={(e) => setRows(parseInt(e.target.value))} />
        </label>
        <label>
          Columns: <input type="number" min="2" value={cols} onChange={(e) => setCols(parseInt(e.target.value))} />
        </label>
        <button onClick={generateTable}>Generate Table</button>
        <button onClick={addRow}>➕ Add Row</button>
        <button onClick={addCol}>➕ Add Column</button>
        <button onClick={downloadCSV}>Download CSV</button>
        <button onClick={clearTable}>Clear Table</button>
      </div>

      <div className="controls">
        <label>
          Enter your email (optional):{" "}
          <input type="email" value={userEmail} onChange={(e) => setUserEmail(e.target.value)} placeholder="example@gmail.com" />
        </label>
        <button onClick={saveTableWithCode}>💾 Save Table with Code</button>
        {saveCode && <span className="code-display">Your Code: {saveCode}</span>}
      </div>

      <div className="controls">
        <label>
          Enter Code to Load:{" "}
          <input type="text" value={loadCode} onChange={(e) => setLoadCode(e.target.value)} />
        </label>
        <button onClick={loadTableByCode}>📂 Load Table</button>
        <button onClick={deleteTableByCode}>🗑️ Delete Table</button>
      </div>

      <div id="tableContainer">
        {tableData.length > 0 && (
          <table className="scheduler-table">
            <tbody>
              {tableData.map((row, r) => (
                <tr key={r}>
                  {row.map((cell, c) => (
                    <td key={c} className={r === 0 || c === 0 ? "header" : "cell"}>
                      <div className="cell-wrapper">
                        <input
                          type="text"
                          value={cell}
                          onChange={(e) => handleCellChange(r, c, e.target.value)}
                          className="cell-input"
                        />
                        {r !== 0 && c !== 0 && (
                          <input
                            type="checkbox"
                            onChange={(e) =>
                              e.target.checked
                                ? e.target.parentNode.classList.add("highlight")
                                : e.target.parentNode.classList.remove("highlight")
                            }
                            className="cell-checkbox"
                          />
                        )}
                      </div>
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}

export default SchedulerMode;
