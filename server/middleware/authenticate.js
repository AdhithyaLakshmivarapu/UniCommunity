const jwt = require('jsonwebtoken');
const config = require('../config');
const { User } = require('../models');
const AppError = require('../utils/AppError');

/**
 * Authenticate JWT from Authorization header.
 * Attaches req.user = { id, role, status }.
 */
const authenticate = async (req, _res, next) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      throw new AppError('Authentication required', 401, 'AUTH_REQUIRED');
    }

    const token = authHeader.split(' ')[1];
    const decoded = jwt.verify(token, config.jwtSecret);

    // Fetch fresh user to check current status
    const user = await User.findById(decoded.userId).select('role status');
    if (!user) {
      throw new AppError('User not found', 401, 'USER_NOT_FOUND');
    }
    if (user.status === config.userStatus.PENDING) {
      throw new AppError(
        'Your account is pending admin approval',
        403,
        'ACCOUNT_PENDING'
      );
    }
    if (user.status !== config.userStatus.ACTIVE) {
      throw new AppError(
        `Account is ${user.status}`,
        403,
        'ACCOUNT_INACTIVE'
      );
    }

    req.user = {
      id: user._id.toString(),
      role: user.role,
      status: user.status,
    };
    next();
  } catch (err) {
    next(err);
  }
};

module.exports = authenticate;
