const fs = require("fs");
const path = require("path");

const examplePath = path.join(__dirname, "../../frontend/public/assets/example.json");

// Helper functions
const readData = () => {
  try {
    const raw = fs.readFileSync(examplePath, "utf-8");
    return JSON.parse(raw);
  } catch {
    return [];
  }
};
const writeData = (data) => {
  fs.writeFileSync(examplePath, JSON.stringify(data, null, 2));
};

// GET all
const getAll = (req, res) => {
  res.json(readData());
};

// GET by input
const findByInput = (req, res) => {
  const { input } = req.query;
  if (!input) return res.status(400).json({ message: "input query is required" });

  const data = readData();
  const result = data.find(item => item.input === input);
  res.json(result || { response: "No response found" });
};

// POST add single
const addMessage = (req, res) => {
  const { input, response, reward = 1 } = req.body;
  if (!input || !response) return res.status(400).json({ message: "input and response are required" });

  const data = readData();
  const newId = data.length ? data[data.length - 1].id + 1 : 1;

  const newMessage = { id: newId, input, response, reward };
  data.push(newMessage);
  writeData(data);

  res.json(newMessage);
};

// POST bulk insert
const bulkInsert = (req, res) => {
  const newMessages = req.body;
  if (!Array.isArray(newMessages)) return res.status(400).json({ message: "Expected array of messages" });

  const invalid = newMessages.find(m => !m.input || !m.response);
  if (invalid) return res.status(400).json({ message: "All messages need input & response" });

  const data = readData();
  const lastId = data.length ? data[data.length - 1].id : 0;

  newMessages.forEach((msg, i) => {
    data.push({ id: lastId + i + 1, input: msg.input, response: msg.response, reward: msg.reward || 1 });
  });

  writeData(data);
  res.json({ success: true, added: newMessages.length });
};

// PUT update
const updateById = (req, res) => {
  const { id } = req.params;
  const { input, response, reward } = req.body;
  const data = readData();

  const idx = data.findIndex(m => m.id == id);
  if (idx === -1) return res.status(404).json({ message: "Not found" });

  data[idx] = { id: Number(id), input, response, reward: reward || data[idx].reward };
  writeData(data);

  res.json(data[idx]);
};

// DELETE
const deleteById = (req, res) => {
  const { id } = req.params;
  const filtered = readData().filter(m => m.id != id);
  writeData(filtered);
  res.json({ message: "Deleted successfully" });
};

module.exports = { getAll, findByInput, addMessage, bulkInsert, updateById, deleteById };
