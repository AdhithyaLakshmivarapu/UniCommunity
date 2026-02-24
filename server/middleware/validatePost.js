const AppError = require('../utils/AppError');
const config = require('../config');
const mongoose = require('mongoose');

/**
 * Validate post creation input before it reaches the controller/service.
 * Provides clear, field-specific error messages.
 */
const validatePostCreate = (req, _res, next) => {
  const { title, content, forumId } = req.body;
  const errors = [];

  // forumId
  if (!forumId) {
    errors.push('Please select a forum');
  } else if (!mongoose.Types.ObjectId.isValid(forumId)) {
    errors.push('Invalid forum selection');
  }

  // title
  if (!title || typeof title !== 'string' || title.trim().length === 0) {
    errors.push('Title is required');
  } else {
    const trimmed = title.trim();
    if (trimmed.length < config.titleMinLength) {
      errors.push(`Title must be at least ${config.titleMinLength} characters`);
    }
    if (trimmed.length > config.titleMaxLength) {
      errors.push(`Title must be at most ${config.titleMaxLength} characters`);
    }
  }

  // content
  if (!content || typeof content !== 'string' || content.trim().length === 0) {
    errors.push('Content is required');
  } else {
    const trimmed = content.trim();
    if (trimmed.length < config.contentMinLength) {
      errors.push(`Content must be at least ${config.contentMinLength} characters`);
    }
    if (trimmed.length > config.contentMaxLength) {
      errors.push(`Content must be at most ${config.contentMaxLength} characters`);
    }
  }

  if (errors.length > 0) {
    return next(new AppError(errors.join('. '), 400, 'VALIDATION_ERROR'));
  }

  // Trim whitespace
  req.body.title = title.trim();
  req.body.content = content.trim();
  next();
};

/**
 * Validate post edit input.
 */
const validatePostEdit = (req, _res, next) => {
  const { title, content } = req.body;
  const errors = [];

  if (title !== undefined) {
    if (typeof title !== 'string' || title.trim().length === 0) {
      errors.push('Title cannot be empty');
    } else {
      const trimmed = title.trim();
      if (trimmed.length < config.titleMinLength) {
        errors.push(`Title must be at least ${config.titleMinLength} characters`);
      }
      if (trimmed.length > config.titleMaxLength) {
        errors.push(`Title must be at most ${config.titleMaxLength} characters`);
      }
      req.body.title = trimmed;
    }
  }

  if (content !== undefined) {
    if (typeof content !== 'string' || content.trim().length === 0) {
      errors.push('Content cannot be empty');
    } else {
      const trimmed = content.trim();
      if (trimmed.length < config.contentMinLength) {
        errors.push(`Content must be at least ${config.contentMinLength} characters`);
      }
      if (trimmed.length > config.contentMaxLength) {
        errors.push(`Content must be at most ${config.contentMaxLength} characters`);
      }
      req.body.content = trimmed;
    }
  }

  if (errors.length > 0) {
    return next(new AppError(errors.join('. '), 400, 'VALIDATION_ERROR'));
  }
  next();
};

module.exports = { validatePostCreate, validatePostEdit };
