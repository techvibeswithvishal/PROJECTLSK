const express = require("express");
const router = express.Router();
const messageController = require("../controllers/messageController"); // import first

// Bulk insert
router.post("/bulk", messageController.bulkInsert);

// Regular CRUD routes
router.get("/", messageController.getAll);
router.get("/find", messageController.findByInput);
router.post("/", messageController.addMessage);
router.put("/:id", messageController.updateById);
router.delete("/:id", messageController.deleteById);

module.exports = router;
