const Joi = require('joi');
const create = Joi.object({
  name: Joi.string().required(),
  price: Joi.number().positive().required(),
  stock: Joi.number().integer().min(0).required(),
  description: Joi.string().allow('', null)
});
module.exports = { create };
