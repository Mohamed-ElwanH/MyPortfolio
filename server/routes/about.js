const express = require("express");
const aboutSchema = require("../models/About.js");
const router = express.Router();
const About = aboutSchema;
const multer = require('multer');
const upload = multer();
const { sendError, sendNotFound, pickFields } = require('../utils/errors.js');

const ABOUT_FIELDS = [
  'fullName', 'title', 'photoURL', 'location', 'availability', 'email',
  'shortBio', 'longBio', 'githubURL', 'linkedInURL',
];

router.patch('/', upload.none(), async (req, res) => {
  try {
    const payload = pickFields(req.body, ABOUT_FIELDS);
    if (Object.keys(payload).length === 0) {
      return res.status(400).json({ error: 'No fields to update' });
    }

    // Validate photoURL: if present and non-empty, must start with http:// or https://
    if (payload.photoURL && payload.photoURL !== '') {
      const url = payload.photoURL.trim();
      if (url && !url.startsWith('http://') && !url.startsWith('https://')) {
        return res.status(400).json({ error: 'Photo URL must start with http:// or https://' });
      }
      if (url.length > 500) {
        return res.status(400).json({ error: 'Photo URL must be 500 characters or less' });
      }
    }

    const about = await About.findByIdAndUpdate('singleton', payload, {
      new: true,
      upsert: true,
      runValidators: true,
    });
    res.json(about);
  } catch (err) {
    sendError(res, err);
  }
});

router.get('/', async (req, res) => {
  try {
    const about = await About.findById('singleton');
    if (!about) {
      return sendNotFound(res, 'About info has not been set up yet');
    }
    res.json(about);
  } catch (err) {
    sendError(res, err);
  }
});

module.exports = router;
