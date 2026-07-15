import mongoose from 'mongoose';

const SubCategorySchema = new mongoose.Schema({
  name: { type: String, required: true },
  slug: { type: String, required: true },
  count: { type: Number, default: 0 }
}, { _id: false });

const CategorySchema = new mongoose.Schema({
  id: { type: String, required: true, unique: true }, // Slug ID
  name: { type: String, required: true },
  slug: { type: String, required: true, unique: true },
  icon: { type: String }, // emoji/icon name
  count: { type: Number, default: 0 },
  subcategories: [SubCategorySchema]
}, { timestamps: true });

export const Category = mongoose.model('Category', CategorySchema);
