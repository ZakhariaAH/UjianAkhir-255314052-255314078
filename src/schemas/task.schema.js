const Joi = require('joi');

const createTaskSchema = Joi.object({
  title: Joi.string().trim().max(150).required(),
  description: Joi.string().allow('', null),
  deadline: Joi.string().pattern(/^\d{4}-\d{2}-\d{2}$/).allow('', null),
  assigned_to: Joi.number().integer().positive().allow('', null)
});

const updateTaskStatusSchema = Joi.object({
  status: Joi.string().valid('todo', 'in_progress', 'done').required()
});

const revertTaskSchema = Joi.object({
  status: Joi.string().valid('todo', 'in_progress').required(),
});
module.exports = { createTaskSchema, updateTaskStatusSchema, revertTaskSchema };