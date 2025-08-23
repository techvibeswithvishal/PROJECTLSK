const fs = require("fs");
const path = require("path");

const newExamplePath = path.join(__dirname, "../public/newexample.json");

// Helpers
const readData = () => {
  try {
    const raw = fs.readFileSync(newExamplePath, "utf-8");
    return JSON.parse(raw);
  } catch {
    return [];
  }
};

const writeData = (data) => {
  fs.writeFileSync(newExamplePath, JSON.stringify(data, null, 2));
};

// CRUD Handlers
const getAll = (req, res) => {
  const data = readData();
  res.json(data);
};

const addMessage = (req, res) => {
  const { input, response, reward = 1 } = req.body;
  if (!input || !response) {
    return res.status(400).json({ message: "input and response are required" });
  }

  const data = readData();
  const newId = data.length > 0 ? data[data.length - 1].id + 1 : 1;

  const newMessage = { id: newId, input, response, reward };
  data.push(newMessage);
  writeData(data);

  res.json(newMessage);
};

const bulkInsert = (req, res) => {
  const newMessages = req.body;
  if (!Array.isArray(newMessages)) {
    return res.status(400).json({ message: "Expected an array of messages" });
  }

  const data = readData();
  const lastId = data.length > 0 ? data[data.length - 1].id : 0;

  newMessages.forEach((msg, index) => {
    data.push({
      id: lastId + index + 1,
      input: msg.input,
      response: msg.response,
      reward: msg.reward || 1,
    });
  });

  writeData(data);

  res.json({ success: true, added: newMessages.length });
};

const updateById = (req, res) => {
  const { id } = req.params;
  const { input, response, reward } = req.body;

  const data = readData();
  const index = data.findIndex((item) => item.id == id);
  if (index === -1) return res.status(404).json({ message: "Not found" });

  data[index] = { id: Number(id), input, response, reward: reward || 1 };
  writeData(data);
  res.json(data[index]);
};

const deleteById = (req, res) => {
  const { id } = req.params;
  const data = readData();
  const filtered = data.filter((item) => item.id != id);
  writeData(filtered);
  res.json({ message: "Deleted successfully" });
};

module.exports = {
  getAll,
  addMessage,
  bulkInsert,
  updateById,
  deleteById,
};
