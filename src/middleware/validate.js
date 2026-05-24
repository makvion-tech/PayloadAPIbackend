const validate = (schema) => (req, res, next) => {
  const { error, value } = schema.validate(req.body, { abortEarly: false });

  if (error) {
    const errors = error.details.map(d => ({
      field:   d.path.join('.'),
      message: d.message.replace(/"/g, ''),
    }));
    return res.status(400).json({ success: false, errors });
  }

  req.body = value;
  next();
};

module.exports = validate;
