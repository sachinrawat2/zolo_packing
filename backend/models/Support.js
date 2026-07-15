import mongoose from 'mongoose';

const SupportReplySchema = new mongoose.Schema({
  senderId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  message: { type: String, required: true },
  timestamp: { type: Date, default: Date.now, required: true }
}, { _id: false });

const SupportSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  subject: { type: String, required: true },
  message: { type: String, required: true },
  status: { type: String, enum: ['Open', 'Closed'], default: 'Open', required: true },
  replies: [SupportReplySchema]
}, { timestamps: true });

export const Support = mongoose.model('Support', SupportSchema);
