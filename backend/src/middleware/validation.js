// backend/src/middleware/validation.js

import Joi from 'joi';

export const validateRequest = (schema) => {
  return (req, res, next) => {

    console.log('=== VALIDATION DEBUG ===');
    console.log('Validating body:', req.body);
    console.log('Email for validation:', req.body?.email);
    console.log('========================');
    const { error } = schema.validate(req.body);
    
    if (error) {
      console.log('Validation error details:', error.details);
      const errorMessage = error.details.map(detail => detail.message).join(', ');
      return res.status(400).json({ error: errorMessage });
    }
    
    next();
  };
};

export const loginSchema = Joi.object({
  email: Joi.string().email({ tlds: false }).required(),
  password: Joi.string().min(1).required()
});

export const noteSchema = Joi.object({
  title: Joi.string().min(1).max(255).required(),
  content: Joi.string().allow('').max(10000).required()
});

export const noteUpdateSchema = Joi.object({
  title: Joi.string().min(1).max(255),
  content: Joi.string().allow('').max(10000)
}).min(1);
