const express = require("express");
const multer = require("multer");
const csv = require("csv-parser");
const fs = require("fs");

const Contact = require("../../models/Contact");

const router = express.Router();

const upload = multer({ dest: "uploads/" });

router.get("/", async (req, res) => {
  const contacts = await Contact.find();
  res.json(contacts);
});

router.post("/", async (req, res) => {
  try {
    const contact = await Contact.create(req.body);
    res.json(contact);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.post("/import", upload.single("file"), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        error: "No file uploaded",
      });
    }

    const results = [];

    fs.createReadStream(req.file.path)
      .pipe(csv())
      .on("data", (data) => {
        results.push({
          name: data.name,
          company: data.company,
          role: data.role,
          email: data.email,
          notes: data.notes,
          attributes: {
            Industry: data.Industry,
            Location: data.Location,
          },
        });
      })
      .on("end", async () => {
        await Contact.insertMany(results);

        fs.unlinkSync(req.file.path);

        res.json({
          message: "Contacts imported successfully",
          count: results.length,
        });
      });
  } catch (err) {
    console.error(err);

    res.status(500).json({
      error: err.message,
    });
  }
});

module.exports = router;