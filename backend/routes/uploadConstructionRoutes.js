const express = require("express");
const multer = require("multer");

const router = express.Router();

const {
    uploadConstructionLead,
} = require("../controllers/uploadConstructionController");

const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, "uploads/");
    },

    filename: (req, file, cb) => {
        cb(null, Date.now() + "-" + file.originalname);
    },
});

const upload = multer({ storage });

router.post(
    "/upload-construction",
    upload.single("file"),
    uploadConstructionLead
);

module.exports = router;