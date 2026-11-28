const test = require('node:test');
const assert = require('node:assert/strict');
const jwt = require('jsonwebtoken');

process.env.JWT_SECRET = 'test-secret-not-used-in-production';

const dbPath = require.resolve('../dist/database/config.js');
require.cache[dbPath] = {
  id: dbPath,
  filename: dbPath,
  loaded: true,
  exports: {
    getDatabase: () => ({
      query: async () => [{ id: 1, email: 'demo@example.com', role: 'user' }],
    }),
  },
};

const { authenticateToken } = require('../dist/middleware/auth.js');

const response = () => ({
  status(code) { this.statusCode = code; return this; },
  json(body) { this.body = body; return this; },
});

test('rejects a missing token', async () => {
  const res = response();
  await authenticateToken({ headers: {} }, res, () => assert.fail('next should not run'));
  assert.equal(res.statusCode, 401);
});

test('rejects an invalid token', async () => {
  const res = response();
  await authenticateToken({ headers: { authorization: 'Bearer not-a-token' } }, res,
    () => assert.fail('next should not run'));
  assert.equal(res.statusCode, 403);
});

test('accepts a valid token and sets the user', async () => {
  const token = jwt.sign({ userId: 1 }, process.env.JWT_SECRET);
  const req = { headers: { authorization: `Bearer ${token}` } };
  let called = false;
  await authenticateToken(req, response(), () => { called = true; });
  assert.equal(called, true);
  assert.equal(req.user.email, 'demo@example.com');
});
