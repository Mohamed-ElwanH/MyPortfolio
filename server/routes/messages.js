const express = require('express');
const msgSchema = require('../models/Messages.js');
const router = express.Router();
const Messages = msgSchema;
const { sendError, sendNotFound, pickFields } = require('../utils/errors.js');
const { rateLimit } = require('express-rate-limit');

// Public contact-form endpoint: 5 messages per IP per 15 minutes.
const messageLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 5,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  handler: (req, res) => res.status(429).json({ error: 'Too many messages. Please try again later.' }),
});

// Only these are client-supplied on POST; date and status are server-set.
const MESSAGE_FIELDS = ['name', 'email', 'message'];
const MESSAGE_UPDATE_FIELDS = ['name', 'email', 'message', 'date', 'status'];
const MESSAGE_STATUSES = ['unread', 'read'];

router.post("/", messageLimiter, async (req, res) => {
  try {
    const data = pickFields(req.body, MESSAGE_FIELDS);
    data.date = new Date().toISOString().slice(0, 10); // YYYY-MM-DD (UTC)
    data.status = 'unread';
    const msg = await Messages.create(data);
    res.status(201).json(msg);
  } catch (err) {
    sendError(res, err);
  }
});

router.get("/", async (req, res) => {
  try {
    const filter = {};
    if (req.query.status !== undefined) {
      if (req.query.status !== 'unread' && req.query.status !== 'read') {
        return res.status(400).json({ error: 'status must be "unread" or "read"' });
      }
      filter.status = req.query.status;
    }
    // Newest first (date desc, then insertion order via _id desc).
    const msgs = await Messages.find(filter).sort({ date: -1, _id: -1 });
    res.status(200).json(msgs);
  } catch (err) {
    sendError(res, err);
  }
});

router.get("/:id", async (req, res) => {
  try {
    const msg = await Messages.findById(req.params.id);
    if (!msg) {
      return sendNotFound(res, 'Message not found');
    }
    res.status(200).json(msg);
  } catch (err) {
    sendError(res, err);
  }
});

// Mark a message read/unread; accepts only {status}.
router.patch("/:id", async (req, res) => {
  try {
    const { status } = req.body;
    if (status !== 'read' && status !== 'unread') {
      return res.status(400).json({ error: 'status must be "read" or "unread"' });
    }
    const msg = await Messages.findByIdAndUpdate(req.params.id, { status }, {
      new: true,
      runValidators: true,
    });
    if (!msg) {
      return sendNotFound(res, 'Message not found');
    }
    res.status(200).json(msg);
  } catch (err) {
    sendError(res, err);
  }
});

router.put("/:id", async (req, res) => {
  try {
    const update = pickFields(req.body, MESSAGE_UPDATE_FIELDS);
    if (Object.keys(update).length === 0) {
      return res.status(400).json({ error: 'Body is required' });
    }
    const msg = await Messages.findByIdAndUpdate(req.params.id, update, {
      new: true,
      runValidators: true,
    });
    if (!msg) {
      return sendNotFound(res, 'Message not found');
    }
    res.status(200).json(msg);
  } catch (err) {
    sendError(res, err);
  }
});

router.delete("/:id", async (req, res) => {
  try {
    const msg = await Messages.findByIdAndDelete(req.params.id);
    if (!msg) {
      return sendNotFound(res, 'Message not found');
    }
    res.status(200).json(msg);
  } catch (err) {
    sendError(res, err);
  }
});

module.exports = router;
