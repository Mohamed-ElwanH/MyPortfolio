// Shared helpers for consistent route error handling and request field whitelisting.

// Map a caught error to a consistent JSON response:
// ValidationError / bulk-write validation -> 400, CastError -> 400, anything else -> 500
// (generic message, no internals leaked to the client).
function sendError(res, err) {
  if (err && err.name === 'ValidationError') {
    return res.status(400).json({ error: err.message });
  }
  if (err && err.name === 'MongooseBulkWriteError' && Array.isArray(err.validationErrors)) {
    const messages = err.validationErrors
      .map(e => (e && e.error && e.error.message) || (e && e.message) || String(e))
      .join('; ');
    return res.status(400).json({ error: messages || 'Validation failed' });
  }
  if (err && err.name === 'CastError') {
    return res.status(400).json({ error: 'Invalid id' });
  }
  return res.status(500).json({ error: 'Server error' });
}

// 404 with a JSON {error} body.
function sendNotFound(res, message) {
  return res.status(404).json({ error: message });
}

// Pick only the given fields from a request body, skipping missing ones.
function pickFields(body, fields) {
  const out = {};
  for (const field of fields) {
    if (body && body[field] !== undefined) {
      out[field] = body[field];
    }
  }
  return out;
}

module.exports = { sendError, sendNotFound, pickFields };
