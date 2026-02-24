const mongoose = require('mongoose');
const AppError = require('../utils/AppError');

/**
 * Validates that all specified request params are valid MongoDB ObjectIds.
 * Usage: validateObjectId('id', 'postId')
 */
const validateObjectId = (...paramNames) => {
  return (req, _res, next) => {
    for (const param of paramNames) {
      const value = req.params[param] || req.body[param];
      if (value && !mongoose.Types.ObjectId.isValid(value)) {
        return next(
          new AppError(`Invalid ObjectId: ${param}`, 400, 'INVALID_OBJECT_ID')
        );
      }
    }
    next();
  };
};

module.exports = validateObjectId;
