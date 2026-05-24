const Joi = require('joi');

const registerSchema = Joi.object({
  // ── Personal ──────────────────────────────────────────
  firstName: Joi.string().min(2).max(60).required()
    .messages({ 'string.empty': 'First name is required', 'string.min': 'First name must be at least 2 characters' }),

  lastName: Joi.string().min(2).max(60).required()
    .messages({ 'string.empty': 'Last name is required' }),

  dob: Joi.string().isoDate().required()
    .messages({ 'string.empty': 'Date of birth is required', 'string.isoDate': 'Invalid date format' }),

  gender: Joi.string().valid('Male', 'Female', 'Non-binary', 'Prefer not to say').required()
    .messages({ 'any.only': 'Please select a valid gender option' }),

  phone: Joi.string().min(7).max(20).required()
    .messages({ 'string.empty': 'Phone number is required', 'string.min': 'Phone number is too short' }),

  nationality: Joi.string().required()
    .messages({ 'string.empty': 'Nationality is required' }),

  // ── Academic ──────────────────────────────────────────
  faculty: Joi.string().required()
    .messages({ 'string.empty': 'Faculty is required' }),

  department: Joi.string().required()
    .messages({ 'string.empty': 'Department is required' }),

  entryLevel: Joi.string().valid('100 Level (Fresh entry)', '200 Level (Direct entry)', 'Postgraduate').required()
    .messages({ 'any.only': 'Please select a valid entry level' }),

  session: Joi.string().required()
    .messages({ 'string.empty': 'Academic session is required' }),

  studyMode: Joi.string().valid('Full-time', 'Part-time', 'Distance').required()
    .messages({ 'any.only': 'Please select a valid study mode' }),

  qualification: Joi.string().required()
    .messages({ 'string.empty': 'Previous qualification is required' }),

  statement: Joi.string().max(2000).allow('').optional(),

  // ── Account ───────────────────────────────────────────
  email: Joi.string().email().required()
    .messages({ 'string.email': 'Please enter a valid email address', 'string.empty': 'Email is required' }),

  password: Joi.string().min(8).required()
    .messages({ 'string.min': 'Password must be at least 8 characters', 'string.empty': 'Password is required' }),

  // ── Optional ──────────────────────────────────────────
  referral: Joi.string().allow('').optional(),
});

module.exports = { registerSchema };
