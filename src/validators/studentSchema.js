const Joi = require('joi');

/**
 * Student Registration Schema
 * 
 * Security considerations:
 * - Password: min 8 chars, must contain uppercase, number, special char
 * - Email: strict format validation
 * - All strings: max length to prevent buffer overflow / DoS
 * - Enum fields: whitelist-only values (prevents injection)
 */
const registerSchema = Joi.object({

  // ── Personal ────────────────────────────────────────
  firstName: Joi.string().min(2).max(60).trim().required()
    .messages({ 'string.empty': 'First name is required', 'string.min': 'Min 2 characters' }),

  lastName: Joi.string().min(2).max(60).trim().required()
    .messages({ 'string.empty': 'Last name is required' }),

  dob: Joi.string().isoDate().required()
    .messages({ 'string.isoDate': 'Invalid date format', 'string.empty': 'Date of birth is required' }),

  gender: Joi.string()
    .valid('Male', 'Female', 'Non-binary', 'Prefer not to say').required()
    .messages({ 'any.only': 'Invalid gender value' }),

  phone: Joi.string().min(7).max(20).trim().required()
    .messages({ 'string.empty': 'Phone number is required' }),

  nationality: Joi.string().max(60).trim().required()
    .messages({ 'string.empty': 'Nationality is required' }),

  // ── Academic ─────────────────────────────────────────
  faculty: Joi.string().max(100).trim().required()
    .messages({ 'string.empty': 'Faculty is required' }),

  department: Joi.string().max(100).trim().required()
    .messages({ 'string.empty': 'Department is required' }),

  entryLevel: Joi.string()
    .valid('100 Level (Fresh entry)', '200 Level (Direct entry)', 'Postgraduate').required()
    .messages({ 'any.only': 'Invalid entry level' }),

  session: Joi.string().max(20).trim().required()
    .messages({ 'string.empty': 'Session is required' }),

  studyMode: Joi.string()
    .valid('Full-time', 'Part-time', 'Distance').required()
    .messages({ 'any.only': 'Invalid study mode' }),

  qualification: Joi.string().max(100).trim().required()
    .messages({ 'string.empty': 'Qualification is required' }),

  statement: Joi.string().max(2000).trim().allow('').optional(),

  // ── Account ──────────────────────────────────────────
  email: Joi.string().email({ tlds: { allow: false } }).lowercase().trim().required()
    .messages({ 'string.email': 'Please enter a valid email address', 'string.empty': 'Email is required' }),

  // Strong password policy:
  // - Min 8 chars
  // - At least 1 uppercase
  // - At least 1 number
  // - At least 1 special character
  password: Joi.string()
    .min(8)
    .max(72)  // bcrypt max is 72 bytes
    .pattern(/^(?=.*[A-Z])(?=.*[0-9])(?=.*[^A-Za-z0-9])/)
    .required()
    .messages({
      'string.min':     'Password must be at least 8 characters',
      'string.max':     'Password is too long',
      'string.pattern.base': 'Password must include an uppercase letter, a number, and a special character',
      'string.empty':   'Password is required',
    }),

  // ── Optional ─────────────────────────────────────────
  referral: Joi.string().max(60).allow('').optional(),
});

module.exports = { registerSchema };
