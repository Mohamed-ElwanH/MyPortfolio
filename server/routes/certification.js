const express = require('express');
const certSchema = require('../models/Certification.js');
const router = express.Router();
const Certification = certSchema;
const { sendError, sendNotFound, pickFields } = require('../utils/errors.js');

const CERT_FIELDS = ['certName', 'year', 'desc'];

router.post("/", async (req, res) => {
  try {
    const cert = await Certification.create(pickFields(req.body, CERT_FIELDS));
    res.status(201).json(cert);
  } catch (err) {
    sendError(res, err);
  }
});

router.get("/", async (req, res) => {
  try {
    const cert = await Certification.find();
    res.status(200).json(cert);
  } catch (err) {
    sendError(res, err);
  }
});

router.get("/:id", async (req, res) => {
  try {
    const cert = await Certification.findById(req.params.id);
    if (!cert) {
      return sendNotFound(res, 'Certification not found');
    }
    res.status(200).json(cert);
  } catch (err) {
    sendError(res, err);
  }
});

router.put("/:id", async (req, res) => {
  try {
    const update = pickFields(req.body, CERT_FIELDS);
    if (Object.keys(update).length === 0) {
      return res.status(400).json({ error: 'Body is required' });
    }
    const cert = await Certification.findByIdAndUpdate(req.params.id, update, {
      new: true,
      runValidators: true,
    });
    if (!cert) {
      return sendNotFound(res, 'Certification not found');
    }
    res.status(200).json(cert);
  } catch (err) {
    sendError(res, err);
  }
});

router.delete("/:id", async (req, res) => {
  try {
    const cert = await Certification.findByIdAndDelete(req.params.id);
    if (!cert) {
      return sendNotFound(res, 'Certification not found');
    }
    res.status(200).json(cert);
  } catch (err) {
    sendError(res, err);
  }
});

module.exports = router;
