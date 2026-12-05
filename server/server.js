const express = require('express');
const connectDB = require('./config/db.js');
const cors = require('cors');
const helmet = require('helmet');
const app = express();

// When behind reverse proxies (nginx, Vercel...), trust the given hop count
// so req.ip reflects the real client for rate limiting.
if (process.env.TRUST_PROXY) {
  const trustProxy = Number(process.env.TRUST_PROXY);
  if (Number.isInteger(trustProxy) && trustProxy >= 0) {
    app.set('trust proxy', trustProxy);
  }
}

const corsOrigin = (process.env.CORS_ORIGIN || 'http://localhost:4200')
  .split(',')
  .map(origin => origin.trim())
  .filter(Boolean);

app.use(helmet());

app.use(cors({
  origin: corsOrigin  // comma-separated list, e.g. "http://localhost:4200,https://example.com"
}));

app.use(express.json({ limit: '100kb' }));

const aboutRoute = require('./routes/about.js');
const eduRoute = require('./routes/education.js');
const certRoute = require('./routes/certification.js');
const projRoute = require('./routes/projects.js');
const msgRoute = require('./routes/messages.js');
const skillRoute = require('./routes/skills.js');
const authRoute = require('./routes/auth.js');
const { requireAuthForMethods } = require('./middleware/auth.js');
const { validateAdminEnv } = require('./config/env.js');

// Admin methods on content routes require a Bearer token; GETs stay public.
const ADMIN_METHODS = ['POST', 'PUT', 'PATCH', 'DELETE'];

app.use('/api/about', requireAuthForMethods(ADMIN_METHODS), aboutRoute);
app.use('/api/education', requireAuthForMethods(ADMIN_METHODS), eduRoute);
app.use('/api/certifications', requireAuthForMethods(ADMIN_METHODS), certRoute);
app.use('/api/projects', requireAuthForMethods(ADMIN_METHODS), projRoute);
app.use('/api/skills', requireAuthForMethods(ADMIN_METHODS), skillRoute);
// Messages: reading/moderating is admin-only; submitting via the contact form stays public.
// PUT /:id is protected too (full message rewrite is an admin action).
app.use('/api/messages', requireAuthForMethods(['GET', 'PATCH', 'PUT', 'DELETE']), msgRoute);
app.use('/api/auth', authRoute);

app.get('/api/health', (req, res) => {
  res.status(200).json({ status: 'ok' });
});

// JSON 404 catch-all for unmatched routes
app.use((req, res) => {
  res.status(404).json({ error: 'Not found' });
});

// Central error handler: malformed JSON body -> 400, oversized body -> 413,
// multer rejections -> 400, everything else -> generic 500
app.use((err, req, res, next) => {
  if (err.type === 'entity.parse.failed' || (err instanceof SyntaxError && err.status === 400)) {
    return res.status(400).json({ error: 'Invalid JSON body' });
  }
  if (err.type === 'entity.too.large') {
    return res.status(413).json({ error: 'Payload too large' });
  }
  if (err.name === 'MulterError') {
    return res.status(400).json({ error: err.message });
  }
  console.error(err);
  return res.status(500).json({ error: 'Server error' });
});

const PORT = process.env.PORT || 3000;

if (require.main === module) {
  const envProblems = validateAdminEnv();
  if (envProblems.length > 0) {
    console.error('Server cannot start:', envProblems.join('; '));
    process.exit(1);
  }
  connectDB();
  app.listen(PORT, () => console.log(`Server started at port: ${PORT}`));
}

module.exports = app;