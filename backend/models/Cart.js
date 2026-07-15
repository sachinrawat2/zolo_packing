import mongoose from 'mongoose';

const CartLineSchema = new mongoose.Schema({
  productId: { type: mongoose.Schema.Types.ObjectId, ref: 'Product', required: true },
  name: { type: String, required: true },
  image: { type: String, required: true },
  emoji: { type: String },
  accent: { type: String },
  price: { type: Number, required: true },
  color: { type: String },
  size: { type: String },
  material: { type: String },
  quantity: { type: Number, required: true, default: 1 }
}, { _id: false });

const CartSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
  lines: [CartLineSchema]
}, { timestamps: true });

export const Cart = mongoose.model('Cart', CartSchema);
