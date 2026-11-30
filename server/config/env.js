// Startup validation for the admin auth env vars.
// Called only from the server.js require.main block, so requiring the app
// (e.g. for tests) never triggers it and node --check is unaffected.

const MIN_JWT_SECRET_LENGTH = 32;

function validateAdminEnv() {
  const problems = [];
  if (!process.env.ADMIN_USERNAME || process.env.ADMIN_USERNAME.trim() === '') {
    problems.push('ADMIN_USERNAME is missing');
  }
  if (!process.env.ADMIN_PASSWORD_HASH || process.env.ADMIN_PASSWORD_HASH.trim() === '') {
    problems.push('ADMIN_PASSWORD_HASH is missing');
  }
  if (!process.env.JWT_SECRET) {
    problems.push('JWT_SECRET is missing');
  } else if (process.env.JWT_SECRET.length < MIN_JWT_SECRET_LENGTH) {
    problems.push(`JWT_SECRET must be at least ${MIN_JWT_SECRET_LENGTH} characters`);
  }
  return problems;
}

module.exports = { validateAdminEnv };
