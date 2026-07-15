import mongoose from 'mongoose';

const PaymentSchema = new mongoose.Schema({
  orderId: { type: mongoose.Schema.Types.ObjectId, ref: 'Order', required: true, index: true },
  amount: { type: Number, required: true },
  method: { type: String, required: true }, // e.g. Credit Card, PayPal, Stripe
  status: { type: String, enum: ['Pending', 'Completed', 'Failed'], default: 'Pending', required: true },
  transactionId: { type: String }
}, { timestamps: true });

export const Payment = mongoose.model('Payment', PaymentSchema);
