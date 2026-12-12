import { randomBytes } from 'node:crypto';

let developmentSecret;

export function getJwtSecret() {
    const configuredSecret = process.env.JWT_SECRET?.trim();
    if (configuredSecret) {
        return configuredSecret.length >= 32 ? configuredSecret : null;
    }

    if (process.env.NODE_ENV !== 'development') {
        return null;
    }

    developmentSecret ??= randomBytes(32).toString('hex');
    return developmentSecret;
}
