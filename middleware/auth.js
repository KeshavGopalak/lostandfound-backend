import jwt from 'jsonwebtoken';
import { getJwtSecret } from '../config/jwtSecret.js';

function authenticate(req, res, next) {
    const secret = getJwtSecret();
    if (!secret) {
        return res.status(503).json({ message: 'Authentication is not configured' });
    }

    const authorization = req.headers.authorization || '';
    const token = authorization.startsWith('Bearer ') ? authorization.slice(7) : null;
    if (!token) {
        return res.status(401).json({ message: 'Authentication required' });
    }

    try {
        req.auth = jwt.verify(token, secret);
        return next();
    } catch {
        return res.status(401).json({ message: 'Invalid or expired token' });
    }
}

export function requireAdmin(req, res, next) {
    return authenticate(req, res, () => {
        if (req.auth?.isAdmin !== true || !req.auth.adminId) {
            return res.status(403).json({ message: 'Staff access required' });
        }
        return next();
    });
}

export function requireUser(req, res, next) {
    return authenticate(req, res, () => {
        if (!req.auth?.userId || req.auth.isAdmin === true) {
            return res.status(403).json({ message: 'Student account access required' });
        }
        return next();
    });
}

export function optionalUser(req, res, next) {
    if (!req.headers.authorization) {
        return next();
    }

    return authenticate(req, res, () => {
        if (!req.auth?.userId || req.auth.isAdmin === true) {
            return res.status(403).json({ message: 'Student account access required' });
        }
        return next();
    });
}
