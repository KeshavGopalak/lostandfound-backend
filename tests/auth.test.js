import assert from 'node:assert/strict';
import jwt from 'jsonwebtoken';
import { optionalUser, requireAdmin, requireUser } from '../middleware/auth.js';
import { getJwtSecret } from '../config/jwtSecret.js';

const secret = 'test-secret-with-at-least-thirty-two-characters';
process.env.JWT_SECRET = secret;

function invoke(middleware, authorization) {
    return new Promise((resolve) => {
        const req = { headers: authorization ? { authorization } : {} };
        const res = {
            statusCode: 200,
            status(code) {
                this.statusCode = code;
                return this;
            },
            json(body) {
                resolve({ status: this.statusCode, body });
            },
        };
        middleware(req, res, () => resolve({ status: 200, auth: req.auth }));
    });
}

const adminToken = jwt.sign({ adminId: 'staff-1', isAdmin: true }, secret);
const userToken = jwt.sign({ userId: 'student-1' }, secret);

assert.equal((await invoke(requireAdmin, `Bearer ${adminToken}`)).status, 200);
assert.equal((await invoke(requireAdmin, `Bearer ${userToken}`)).status, 403);
assert.equal((await invoke(requireAdmin)).status, 401);
assert.equal((await invoke(requireUser, `Bearer ${userToken}`)).status, 200);
assert.equal((await invoke(requireUser, `Bearer ${adminToken}`)).status, 403);
assert.equal((await invoke(optionalUser)).status, 200);
assert.equal((await invoke(optionalUser, `Bearer ${userToken}`)).status, 200);

delete process.env.JWT_SECRET;
assert.equal((await invoke(requireAdmin, `Bearer ${adminToken}`)).status, 503);
process.env.JWT_SECRET = 'short';
assert.equal((await invoke(requireAdmin, `Bearer ${adminToken}`)).status, 503);
delete process.env.JWT_SECRET;
process.env.NODE_ENV = 'development';
const localSecret = getJwtSecret();
assert.equal(localSecret.length, 64);
assert.equal(getJwtSecret(), localSecret);
process.env.NODE_ENV = 'production';
assert.equal(getJwtSecret(), null);

console.log('Authentication middleware tests passed.');
