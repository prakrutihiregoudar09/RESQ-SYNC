import { verifyToken } from '../utils/jwt.js';
import { User } from '../models/index.js';

// In-memory revoked token set for explicit logout support during runtime
const revokedTokens = new Set();

export function revokeToken(token) {
  if (token) {
    revokedTokens.add(token);
  }
}

/**
 * Protects private routes by verifying the Bearer JWT token and loading the user from MySQL.
 */
export async function authenticate(req, res, next) {
  try {
    const authHeader = req.headers.authorization || '';
    if (!authHeader.startsWith('Bearer ')) {
      return res.status(401).json({
        success: false,
        message: 'Authentication required. Please provide a Bearer token.',
      });
    }

    const token = authHeader.slice(7).trim();
    if (!token || revokedTokens.has(token)) {
      return res.status(401).json({
        success: false,
        message: 'Invalid or logged-out session token. Please sign in again.',
      });
    }

    const decoded = verifyToken(token);
    const userRow = await User.findByPk(decoded.userId);

    if (!userRow) {
      return res.status(401).json({
        success: false,
        message: 'User account no longer exists.',
      });
    }

    req.user = userRow.toJSON();
    req.token = token;
    next();
  } catch (error) {
    return res.status(401).json({
      success: false,
      message:
        error.name === 'TokenExpiredError'
          ? 'Your session has expired. Please log in again.'
          : 'Invalid authentication token.',
    });
  }
}
