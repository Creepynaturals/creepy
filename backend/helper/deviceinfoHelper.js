const crypto = require('crypto');

/**
 * Generate a device fingerprint based on request headers and IP
 * @param {Object} req - Express request object
 * @returns {Object} Device identification information
 */
const generateDeviceInfo = (req) => {
    
    const ipAddress = req.ip ||
        req.connection.remoteAddress ||
        req.socket.remoteAddress ||
        req.connection.socket.remoteAddress;

    const userAgent = req.headers['user-agent'] || '';
    const acceptLanguage = req.headers['accept-language'] || '';
    const acceptEncoding = req.headers['accept-encoding'] || '';

    const fingerprintSource = `${userAgent}|${acceptLanguage}|${acceptEncoding}|${ipAddress}`;
    const browserFingerprint = crypto
        .createHash('sha256')
        .update(fingerprintSource)
        .digest('hex');

    const deviceId = crypto.randomUUID ?
        crypto.randomUUID() :
        crypto.randomBytes(16).toString('hex');

    return {
        deviceId,
        ipAddress,
        browserFingerprint
    };
};

module.exports = { generateDeviceInfo };