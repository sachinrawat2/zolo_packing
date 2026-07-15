import mongoose from 'mongoose';

const ProductSchema = new mongoose.Schema({
  name: { type: String, required: true },
  slug: { type: String, required: true, unique: true },
  category: { type: String, required: true }, // Slug of category
  subcategory: { type: String }, // Slug of subcategory
  moq: { type: Number, required: true, default: 1 },
  unit: { type: String, required: true, default: 'pcs' },
  image: { type: String, required: true },
  emoji: { type: String },
  accent: { type: String },
  description: { type: String, required: true },
  shortDesc: { type: String },
  sizes: [String],
  materials: [String],
  rating: { type: Number, default: 5 },
  reviews: { type: Number, default: 0 },
  tags: [String],
  bestseller: { type: Boolean, default: false },
  newArrival: { type: Boolean, default: false },
  inStock: { type: Boolean, default: true },
  stockCount: { type: Number, required: true, default: 100 },
  features: [String]
}, { timestamps: true });

ProductSchema.index({ name: 'text', description: 'text' });

export const Product = mongoose.model('Product', ProductSchema);
