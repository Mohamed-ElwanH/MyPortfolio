const express = require('express');
const connectDB = require('./config/db.js');
const cors = require('cors');
const app = express();

const corsOrigin = (process.env.CORS_ORIGIN || 'http://localhost:4200')
  .split(',')
  .map(origin => origin.trim())
  .filter(Boolean);

app.use(cors({
  origin: corsOrigin  // comma-separated list, e.g. "http://localhost:4200,https://example.com"
}));

app.use(express.json());

const aboutRoute = require('./routes/about.js');
const eduRoute = require('./routes/education.js');
const certRoute = require('./routes/certification.js');
const projRoute = require('./routes/projects.js');
const msgRoute = require('./routes/messages.js');
const skillRoute = require('./routes/skills.js');

app.use('/api/about', aboutRoute);
app.use('/api/education', eduRoute);
app.use('/api/certifications', certRoute);
app.use('/api/projects', projRoute);
app.use('/api/messages', msgRoute);
app.use('/api/skills', skillRoute);

app.get('/api/health', (req, res) => {
  res.status(200).json({ status: 'ok' });
});

// JSON 404 catch-all for unmatched routes
app.use((req, res) => {
  res.status(404).json({ error: 'Not found' });
});

// Central error handler: malformed JSON body -> 400, everything else -> generic 500
app.use((err, req, res, next) => {
  if (err.type === 'entity.parse.failed' || (err instanceof SyntaxError && err.status === 400)) {
    return res.status(400).json({ error: 'Invalid JSON body' });
  }
  console.error(err);
  return res.status(500).json({ error: 'Server error' });
});

const PORT = process.env.PORT || 3000;

if (require.main === module) {
  connectDB();
  app.listen(PORT, () => console.log(`Server started at port: ${PORT}`));
}

module.exports = app;