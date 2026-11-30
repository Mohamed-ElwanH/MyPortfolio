const jwt = require('jsonwebtoken');

// Reads "Authorization: Bearer <token>" and verifies it with JWT_SECRET.
// On success attaches { username } to req.admin; otherwise responds 401 {error}.
function requireAuth(req, res, next) {
  const header = req.headers.authorization || '';
  const match = /^Bearer\s+(.+)$/i.exec(header);
  if (!match) {
    return res.status(401).json({ error: 'Authorization required' });
  }
  try {
    const payload = jwt.verify(match[1].trim(), process.env.JWT_SECRET, { algorithms: ['HS256'] });
    req.admin = { username: payload.username };
    next();
  } catch (err) {
    return res.status(401).json({ error: 'Invalid or expired token' });
  }
}

// Mount-level wrapper: require auth only for the given HTTP methods.
function requireAuthForMethods(methods) {
  const protectedMethods = new Set(methods);
  return (req, res, next) => {
    const method = req.method === 'HEAD' ? 'GET' : req.method;
    if (protectedMethods.has(method)) {
      return requireAuth(req, res, next);
    }
    next();
  };
}

module.exports = { requireAuth, requireAuthForMethods };
