const express = require('express');
const skillSchema = require('../models/Skills.js');
const router = express.Router();
const Skills = skillSchema;
const { sendError, sendNotFound, pickFields } = require('../utils/errors.js');

const SKILL_FIELDS = ['skillName', 'category'];

router.post("/", async (req, res) => {
  try {
    const skill = await Skills.create(pickFields(req.body, SKILL_FIELDS));
    res.status(201).json(skill);
  } catch (err) {
    sendError(res, err);
  }
});

router.get("/", async (req, res) => {
  try {
    const skill = await Skills.find();
    res.status(200).json(skill);
  } catch (err) {
    sendError(res, err);
  }
});

router.get("/:id", async (req, res) => {
  try {
    const skill = await Skills.findById(req.params.id);
    if (!skill) {
      return sendNotFound(res, 'Skill not found');
    }
    res.status(200).json(skill);
  } catch (err) {
    sendError(res, err);
  }
});

router.put("/:id", async (req, res) => {
  try {
    const update = pickFields(req.body, SKILL_FIELDS);
    if (Object.keys(update).length === 0) {
      return res.status(400).json({ error: 'Body is required' });
    }
    const skill = await Skills.findByIdAndUpdate(req.params.id, update, {
      new: true,
      runValidators: true,
    });
    if (!skill) {
      return sendNotFound(res, 'Skill not found');
    }
    res.status(200).json(skill);
  } catch (err) {
    sendError(res, err);
  }
});

router.delete("/:id", async (req, res) => {
  try {
    const skill = await Skills.findByIdAndDelete(req.params.id);
    if (!skill) {
      return sendNotFound(res, 'Skill not found');
    }
    res.status(200).json(skill);
  } catch (err) {
    sendError(res, err);
  }
});

module.exports = router;
