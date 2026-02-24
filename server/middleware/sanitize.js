/**
 * XSS sanitization middleware.
 * Strips HTML tags and dangerous patterns from all string fields in req.body.
 * Runs after JSON parsing, before route handlers.
 */

// Strip HTML tags and common XSS vectors from a string
const stripDangerous = (str) => {
  if (typeof str !== 'string') return str;
  return str
    // Remove HTML tags
    .replace(/<[^>]*>/g, '')
    // Remove javascript: protocol
    .replace(/javascript\s*:/gi, '')
    // Remove on* event handlers (onerror, onclick, etc.)
    .replace(/\bon\w+\s*=/gi, '')
    // Remove data: URIs that could execute
    .replace(/data\s*:[^,]*;base64/gi, '');
};

// Recursively sanitize all string values in an object
const sanitizeValue = (value) => {
  if (typeof value === 'string') {
    return stripDangerous(value);
  }
  if (Array.isArray(value)) {
    return value.map(sanitizeValue);
  }
  if (value && typeof value === 'object') {
    const cleaned = {};
    for (const key of Object.keys(value)) {
      cleaned[key] = sanitizeValue(value[key]);
    }
    return cleaned;
  }
  return value;
};

/**
 * Express middleware — sanitizes req.body string fields.
 */
const sanitizeBody = (req, _res, next) => {
  if (req.body && typeof req.body === 'object') {
    req.body = sanitizeValue(req.body);
  }
  next();
};

module.exports = { sanitizeBody, stripDangerous, sanitizeValue };
