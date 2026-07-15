import mongoose from 'mongoose';

const ShippingSchema = new mongoose.Schema({
  orderId: { type: mongoose.Schema.Types.ObjectId, ref: 'Order', required: true, index: true },
  carrier: { type: String, required: true }, // e.g. FedEx, BlueDart, DHL
  trackingNumber: { type: String, required: true },
  status: { type: String, enum: ['Pending', 'Picked up', 'In Transit', 'Out for Delivery', 'Delivered', 'Failed'], default: 'Pending', required: true },
  estimatedDelivery: { type: Date }
}, { timestamps: true });

export const Shipping = mongoose.model('Shipping', ShippingSchema);
