const fs = require("fs");
const path = require("path");

// Path to your JSON file
const dataPath = path.join(__dirname, "../../frontend/public/assets/example.json");

// Helper: read JSON safely
const readData = () => {
  try {
    const raw = fs.readFileSync(dataPath, "utf-8");
    return JSON.parse(raw);
  } catch (err) {
    return [];
  }
};

// Helper: write JSON safely
const writeData = (data) => {
  fs.writeFileSync(dataPath, JSON.stringify(data, null, 2));
};

// Get all messages
const getAll = (req, res) => {
  const data = readData();
  res.json(data);
};

// Find by input
const findByInput = (req, res) => {
  const { input } = req.query;
  if (!input) return res.status(400).json({ message: "input query is required" });

  const data = readData();
  const result = data.find(item => item.input === input);
  res.json(result || { response: "No response found" });
};

// Add single message
const addMessage = (req, res) => {
  const { input, response, reward = 1 } = req.body;
  if (!input || !response) return res.status(400).json({ message: "input and response are required" });

  const data = readData();
  const newId = data.length > 0 ? data[data.length - 1].id + 1 : 1;

  const newMessage = { id: newId, input, response, reward };
  data.push(newMessage);
  writeData(data);

  res.json(newMessage);
};

// Bulk insert messages
const bulkInsert = (req, res) => {
  const newMessages = req.body; // expects an array
  if (!Array.isArray(newMessages)) {
    return res.status(400).json({ message: "Expected an array of messages" });
  }

  // Validate all items
  const invalid = newMessages.find(msg => !msg.input || !msg.response);
  if (invalid) return res.status(400).json({ message: "All messages must have input and response" });

  const data = readData();
  const lastId = data.length > 0 ? data[data.length - 1].id : 0;

  newMessages.forEach((msg, index) => {
    data.push({
      id: lastId + index + 1,
      input: msg.input,
      response: msg.response,
      reward: msg.reward || 1
    });
  });

  writeData(data);

  res.json({ success: true, added: newMessages.length });
};

// Update by ID
const updateById = (req, res) => {
  const { id } = req.params;
  const { input, response, reward } = req.body;
  if (!input || !response) return res.status(400).json({ message: "input and response are required" });

  const data = readData();
  const index = data.findIndex(item => item.id == id);
  if (index === -1) return res.status(404).json({ message: "Not found" });

  data[index] = { id: Number(id), input, response, reward: reward || data[index].reward };
  writeData(data);
  res.json(data[index]);
};

// Delete by ID
const deleteById = (req, res) => {
  const { id } = req.params;
  const data = readData();
  const filtered = data.filter(item => item.id != id);
  writeData(filtered);
  res.json({ message: "Deleted successfully" });
};

module.exports = {
  getAll,
  findByInput,
  addMessage,
  bulkInsert,
  updateById,
  deleteById
};
