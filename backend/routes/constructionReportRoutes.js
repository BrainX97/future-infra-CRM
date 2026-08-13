const express = require("express");
const router = express.Router();

const {
  getConstructionReport,
  updateConstructionLead,
  deleteConstructionLead
} = require("../controllers/constructionControllerReport");

router.get("/report", getConstructionReport);
router.put("/:id", updateConstructionLead);
router.delete("/:id", deleteConstructionLead);

module.exports = router;