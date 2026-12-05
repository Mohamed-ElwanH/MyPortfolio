const express = require("express");
const projectSchema = require("../models/Projects.js");
const router = express.Router();
const Project = projectSchema;
const { sendError, sendNotFound, pickFields } = require('../utils/errors.js');

const PROJECT_FIELDS = ['title', 'meta', 'desc', 'tags', 'img', 'liveLink', 'repoLink'];

router.post("/", async (req, res) => {
  try {
    const proj = await Project.create(pickFields(req.body, PROJECT_FIELDS));
    res.status(201).json(proj);
  } catch (err) {
    sendError(res, err);
  }
});

router.get("/", async (req, res) => {
  try {
    const proj = await Project.find();
    res.status(200).json(proj);
  } catch (err) {
    sendError(res, err);
  }
});

router.get("/:id", async (req, res) => {
  try {
    const proj = await Project.findById(req.params.id);
    if (!proj) {
      return sendNotFound(res, 'Project not found');
    }
    res.status(200).json(proj);
  } catch (err) {
    sendError(res, err);
  }
});

// Replaces the whole collection with the submitted projects.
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
    // Validate every item before touching the collection, so an invalid one
    // leaves the existing data untouched.
    for (const item of data) {
      await new Project(item).validate();
    }
    await Project.deleteMany({});
    const projects = await Project.insertMany(data, { runValidators: true });
    res.status(200).json(projects);
  } catch (err) {
    sendError(res, err);
  }
});

router.put("/:id", async (req, res) => {
  try {
    const update = pickFields(req.body, PROJECT_FIELDS);
    if (Object.keys(update).length === 0) {
      return res.status(400).json({ error: 'Body is required' });
    }
    const proj = await Project.findByIdAndUpdate(req.params.id, update, {
      new: true,
      runValidators: true,
    });
    if (!proj) {
      return sendNotFound(res, 'Project not found');
    }
    res.status(200).json(proj);
  } catch (err) {
    sendError(res, err);
  }
});

router.delete("/:id", async (req, res) => {
  try {
    const proj = await Project.findByIdAndDelete(req.params.id);
    if (!proj) {
      return sendNotFound(res, 'Project not found');
    }
    res.status(200).json(proj);
  } catch (err) {
    sendError(res, err);
  }
});

module.exports = router;
