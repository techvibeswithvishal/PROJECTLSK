// routes/schedulerRoutes.js
const express = require("express");
const router = express.Router();
const schedulerController = require("../controllers/schedulerController");

router.post("/save", schedulerController.saveTable);
router.post("/load", schedulerController.loadTable);
router.post("/delete", schedulerController.deleteTable);

module.exports = router;
