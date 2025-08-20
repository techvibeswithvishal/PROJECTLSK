

const express = require("express");
const router = express.Router();
const schedulerController = require("../controllers/schedulerController");

router.post("/save", schedulerController.saveTable);  // must match frontend path
router.post("/load", schedulerController.loadTable);
router.delete("/delete", schedulerController.deleteTable);

module.exports = router;
