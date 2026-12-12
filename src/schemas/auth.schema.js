const Joi = require('joi');

const registerSchema = Joi.object({
  username: Joi.string().trim().max(100).required(),
  email: Joi.string().email().max(100).required(),
  password: Joi.string().min(6).max(72).required()
});

const loginSchema = Joi.object({
  email: Joi.string().email().required(),
  password: Joi.string().required()
});

module.exports = { registerSchema, loginSchema };