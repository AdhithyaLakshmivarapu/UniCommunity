const config = require('../config');
const AppError = require('../utils/AppError');

/**
 * Centralized permission map.
 * Maps action names to allowed roles.
 */
const permissionMap = {
  // Forum management
  'forum:create': [config.roles.ADMIN],
  'forum:update': [config.roles.ADMIN],
  'forum:delete': [config.roles.ADMIN],

  // Post operations
  'post:create': [config.roles.STUDENT, config.roles.FACULTY, config.roles.ADMIN],
  'post:edit': [config.roles.STUDENT, config.roles.FACULTY, config.roles.ADMIN],
  'post:delete': [config.roles.STUDENT, config.roles.FACULTY, config.roles.ADMIN],
  'post:restore': [config.roles.ADMIN],

  // Answer operations
  'answer:create': [config.roles.STUDENT, config.roles.FACULTY, config.roles.ADMIN],
  'answer:edit': [config.roles.STUDENT, config.roles.FACULTY, config.roles.ADMIN],
  'answer:delete': [config.roles.STUDENT, config.roles.FACULTY, config.roles.ADMIN],
  'answer:restore': [config.roles.ADMIN],

  // Verification
  'answer:verify': [config.roles.FACULTY, config.roles.ADMIN],
  'answer:unverify': [config.roles.FACULTY, config.roles.ADMIN],

  // Voting
  'vote:cast': [config.roles.STUDENT, config.roles.FACULTY, config.roles.ADMIN],
  'vote:remove': [config.roles.STUDENT, config.roles.FACULTY, config.roles.ADMIN],

  // Admin actions
  'user:changeRole': [config.roles.ADMIN],
  'user:changeStatus': [config.roles.ADMIN],

  // Phase 3 – Reports
  'report:create': [config.roles.STUDENT, config.roles.FACULTY, config.roles.ADMIN],
  'report:list': [config.roles.ADMIN],
  'report:resolve': [config.roles.ADMIN],
  'report:dismiss': [config.roles.ADMIN],

  // Phase 3 – Notifications (all authenticated users)
  'notification:list': [config.roles.STUDENT, config.roles.FACULTY, config.roles.ADMIN],
  'notification:read': [config.roles.STUDENT, config.roles.FACULTY, config.roles.ADMIN],

  // Phase 3 – Admin panel
  'admin:logs': [config.roles.ADMIN],
  'admin:dashboard': [config.roles.ADMIN],
  'admin:users': [config.roles.ADMIN],
  'admin:approve': [config.roles.ADMIN],
  'admin:reject': [config.roles.ADMIN],
  'admin:pending': [config.roles.ADMIN],
};

/**
 * Returns middleware that checks if the authenticated user's role
 * is allowed for the given action.
 *
 * Usage: authorize('forum:create')
 */
const authorize = (action) => {
  return (req, _res, next) => {
    const allowedRoles = permissionMap[action];
    if (!allowedRoles) {
      return next(new AppError('Permission not configured', 500, 'PERM_NOT_CONFIGURED'));
    }
    if (!allowedRoles.includes(req.user.role)) {
      return next(new AppError('Forbidden: insufficient permissions', 403, 'FORBIDDEN'));
    }
    next();
  };
};

module.exports = { authorize, permissionMap };
