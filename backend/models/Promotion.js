import mongoose from 'mongoose';

const PromotionSchema = new mongoose.Schema({
  code: { type: String, required: true, unique: true, uppercase: true, trim: true, index: true },
  discountType: { type: String, enum: ['percent', 'flat'], required: true },
  discountAmount: { type: Number, required: true },
  description: { type: String },
  validFrom: { type: Date, required: true, default: Date.now },
  validUntil: { type: Date, required: true },
  usageLimit: { type: Number, default: 1000 },
  usedCount: { type: Number, default: 0, required: true }
}, { timestamps: true });

// TTL index to auto-delete promotions after their validUntil date
PromotionSchema.index({ validUntil: 1 }, { expireAfterSeconds: 0 });

export const Promotion = mongoose.model('Promotion', PromotionSchema);
