import Joi from 'joi';

export const registerSchema = Joi.object({
  name: Joi.string().min(2).max(50).required(),
  email: Joi.string().email().required(),
  password: Joi.string().min(6).required(),
  role: Joi.string().valid('user', 'admin')
});

export const loginSchema = Joi.object({
  email: Joi.string().email().required(),
  password: Joi.string().required()
});

export const forgotPasswordSchema = Joi.object({
  email: Joi.string().email().required()
});

export const resetPasswordSchema = Joi.object({
  password: Joi.string().min(6).required()
});

export const profileUpdateSchema = Joi.object({
  name: Joi.string().min(2).max(50),
  email: Joi.string().email(),
  password: Joi.string().min(6)
});

export const addressSchema = Joi.object({
  name: Joi.string().required(),
  phone: Joi.string().pattern(/^[0-9]{10,12}$/).required().messages({
    'string.pattern.base': 'Phone number must be between 10 and 12 digits.'
  }),
  street: Joi.string().required(),
  city: Joi.string().required(),
  state: Joi.string().required(),
  zipCode: Joi.string().required(),
  country: Joi.string().default('India'),
  isDefault: Joi.boolean()
});

export const productSchema = Joi.object({
  name: Joi.string().required(),
  category: Joi.string().required(),
  subcategory: Joi.string().allow(''),
  moq: Joi.number().integer().min(1).default(1),
  unit: Joi.string().default('pcs'),
  image: Joi.string().required(),
  emoji: Joi.string().allow(''),
  accent: Joi.string().allow(''),
  description: Joi.string().required(),
  shortDesc: Joi.string().allow(''),
  sizes: Joi.array().items(Joi.string()),
  materials: Joi.array().items(Joi.string()),
  stockCount: Joi.number().integer().min(0).default(100),
  features: Joi.array().items(Joi.string())
});

export const orderItemSchema = Joi.object({
  productId: Joi.string().required(),
  name: Joi.string().required(),
  image: Joi.string().required(),
  emoji: Joi.string().allow('', null),
  accent: Joi.string().allow('', null),
  price: Joi.number().positive().required(),
  color: Joi.string().allow('', null),
  size: Joi.string().allow('', null),
  material: Joi.string().allow('', null),
  quantity: Joi.number().integer().min(1).required()
});

export const createOrderSchema = Joi.object({
  items: Joi.array().items(orderItemSchema).min(1).required(),
  shippingAddress: addressSchema.required(),
  totalAmount: Joi.number().positive().required()
});
