/**
 * Validation middleware factory
 * Uses Joi schema to validate req.body
 * Returns structured errors if validation fails
 * Strips unknown fields (whitelist approach — security best practice)
 */
const validate = (schema) => (req, res, next) => {
  const { error, value } = schema.validate(req.body, {
    abortEarly:   false,   // collect ALL errors, not just first
    stripUnknown: true,    // strip fields not in schema (prevents mass assignment)
  });

  if (error) {
    const errors = error.details.map(d => ({
      field:   d.path.join('.'),
      message: d.message.replace(/"/g, ''),
    }));
    return res.status(400).json({ success: false, errors });
  }

  req.body = value; // use validated + sanitized values
  next();
};

module.exports = validate;
