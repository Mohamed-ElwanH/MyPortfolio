const express = require("express");
const mongoose = require("mongoose");
const projectSchema = require("../models/Projects.js");
const router = express.Router();
const Project = projectSchema;
const { sendError, sendNotFound, pickFields } = require('../utils/errors.js');

const PROJECT_FIELDS = ['title', 'meta', 'desc', 'tags', 'img', 'liveLink', 'repoLink'];

router.post("/", async (req, res) => {
  try {
    const maxOrderDoc = await Project.findOne({}, { order: 1 }).sort({ order: -1 });
    const nextOrder = maxOrderDoc ? (maxOrderDoc.order ?? 0) + 1 : 0;
    const data = pickFields(req.body, PROJECT_FIELDS);
    data.order = nextOrder;
    const proj = await Project.create(data);
    res.status(201).json(proj);
  } catch (err) {
    sendError(res, err);
  }
});

router.get("/", async (req, res) => {
  try {
    const proj = await Project.find().sort({ order: 1, createdAt: 1 });
    res.status(200).json(proj);
  } catch (err) {
    sendError(res, err);
  }
});

// Saves a new display order. Body: { ids: [projectId, ...] } - the array index
// becomes the project's order. Must stay registered before /:id so "reorder"
// is not parsed as an id. Write methods are admin-protected at mount level.
router.put('/reorder', async (req, res) => {
  try {
    const { ids } = req.body || {};
    const valid =
      Array.isArray(ids) &&
      ids.length > 0 &&
      ids.every((id) => typeof id === 'string' && mongoose.isValidObjectId(id));
    if (!valid) {
      return res.status(400).json({ error: 'ids must be a non-empty array of project ids' });
    }
    const ops = ids.map((id, index) => ({
      updateOne: {
        filter: { _id: id },
        update: { $set: { order: index } },
      },
    }));
    await Project.bulkWrite(ops);
    const projects = await Project.find().sort({ order: 1, createdAt: 1 });
    res.status(200).json(projects);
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
    // The submitted array order is the display order.
    data.forEach((item, index) => {
      item.order = index;
    });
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
