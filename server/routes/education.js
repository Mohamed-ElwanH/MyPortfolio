const express = require("express");
const educationSchema = require("../models/Education.js");
const router = express.Router();
const Education = educationSchema;
const { sendError, sendNotFound, pickFields } = require('../utils/errors.js');

const EDU_FIELDS = ['degree', 'school', 'date', 'desc'];

router.post("/", async (req, res) => {
  try {
    const edu = await Education.create(pickFields(req.body, EDU_FIELDS));
    res.status(201).json(edu);
  } catch (err) {
    sendError(res, err);
  }
});

router.get("/", async (req, res) => {
  try {
    const edu = await Education.find();
    res.status(200).json(edu);
  } catch (err) {
    sendError(res, err);
  }
});

router.get("/:id", async (req, res) => {
  try {
    const edu = await Education.findById(req.params.id);
    if (!edu) {
      return sendNotFound(res, 'Education entry not found');
    }
    res.status(200).json(edu);
  } catch (err) {
    sendError(res, err);
  }
});

// Replaces the whole collection with the submitted entries.
router.put("/", async (req, res) => {
  try {
    const data = Array.isArray(req.body) ? req.body : [req.body];
    const invalid =
      data.length === 0 ||
      data.some(item =>
        !item || typeof item !== 'object' || Array.isArray(item) || Object.keys(item).length === 0
      );
    if (invalid) {
      return res.status(400).json({ error: 'Body must be a non-empty object or a non-empty array of objects' });
    }
    // Validate every entry before touching the collection, so an invalid one
    // leaves the existing data untouched.
    for (const item of data) {
      await new Education(item).validate();
    }
    await Education.deleteMany({});
    const edu = await Education.insertMany(data, { runValidators: true });
    res.status(200).json(edu);
  } catch (err) {
    sendError(res, err);
  }
});

router.put("/:id", async (req, res) => {
  try {
    const update = pickFields(req.body, EDU_FIELDS);
    if (Object.keys(update).length === 0) {
      return res.status(400).json({ error: 'Body is required' });
    }
    const edu = await Education.findByIdAndUpdate(req.params.id, update, {
      new: true,
      runValidators: true,
    });
    if (!edu) {
      return sendNotFound(res, 'Education entry not found');
    }
    res.status(200).json(edu);
  } catch (err) {
    sendError(res, err);
  }
});

router.delete("/:id", async (req, res) => {
  try {
    const edu = await Education.findByIdAndDelete(req.params.id);
    if (!edu) {
      return sendNotFound(res, 'Education entry not found');
    }
    res.status(200).json(edu);
  } catch (err) {
    sendError(res, err);
  }
});

module.exports = router;
