const jwt = require('jsonwebtoken');
const { User, RevokedToken } = require('../database/setup');
const signingSecret = require('../config/jwt');

// Verify JWT authentication
async function requireAuth(req, res, next) {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
        return res.status(401).json({
            error: 'Authentication required. Please log in.'
        });
    }

    const token = authHeader.split(' ')[1];

    let decoded;

    try {
        decoded = jwt.verify(token, signingSecret, {
            algorithms: ['HS256']
        });
    } catch (error) {
        return res.status(401).json({
            error: 'Invalid or expired token'
        });
    }

    try {
        if (!decoded.id || !decoded.jti || !decoded.exp) {
            return res.status(401).json({
                error: 'Invalid token'
            });
        }

        // Check whether the token has been revoked
        const revoked = await RevokedToken.findOne({
            where: { tokenId: decoded.jti }
        });

        if (revoked) {
            return res.status(401).json({
                error: 'Token has been revoked. Please log in again.'
            });
        }

        // Confirm the user still exists
        const user = await User.findByPk(decoded.id);

        if (!user) {
            return res.status(401).json({
                error: 'User no longer exists'
            });
        }

        req.user = user;
        req.token = decoded;

        next();

    } catch (error) {
        next(error);
    }
}

// Restrict endpoints to authorized roles
function requireRole(...roles) {
    return (req, res, next) => {
        if (!req.user) {
            return res.status(401).json({
                error: 'Authentication required'
            });
        }

        if (!roles.includes(req.user.role)) {
            return res.status(403).json({
                error: 'Insufficient permissions'
            });
        }

        next();
    };
}

module.exports = {
    requireAuth,
    requireRole
};