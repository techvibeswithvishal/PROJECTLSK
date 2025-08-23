const express = require("express");
const router = express.Router();
const newMessageController = require("../controllers/newMessageController");

// CRUD routes for newexample.json
router.get("/", newMessageController.getAll);
router.post("/", newMessageController.addMessage);
router.post("/bulk", newMessageController.bulkInsert);
router.put("/:id", newMessageController.updateById);
router.delete("/:id", newMessageController.deleteById);

module.exports = router;
