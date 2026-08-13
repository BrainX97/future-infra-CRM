// const express = require("express");
// const router = express.Router();

// const {saveConstruction, getConstructionById} = require("../controllers/constructionController");

// router.post("/save", saveConstruction);
// router.put("/update/:id", saveConstruction);
// router.get("/:id", getConstructionById);

// module.exports = router;
const express = require("express");
const router = express.Router();

const {saveConstruction,
    getConstructionById,
    updateConstructionLead,   // was missing from this router — /update/:id was wrongly pointed at saveConstruction
    getConstructionReport,    // add if not already routed elsewhere
    deleteConstructionLead,   // add if not already routed elsewhere
} = require("../controllers/constructionController");

const followUpController = require("../controllers/followUpController");

router.post("/save", saveConstruction);
router.put("/update/:id", updateConstructionLead); // FIXED: was saveConstruction
router.get("/report", getConstructionReport);       // add only if not already registered elsewhere
router.get("/:id", getConstructionById);
router.delete("/:id", deleteConstructionLead);      // add only if not already registered elsewhere

// Follow-up reminders
router.get("/follow-ups/pending", followUpController.getPendingFollowUps);
router.get("/follow-ups/report", followUpController.getFollowUpReport);
router.put("/follow-ups/:id/done", followUpController.markFollowUpDone);

module.exports = router;