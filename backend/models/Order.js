import mongoose from 'mongoose';

const OrderItemSchema = new mongoose.Schema({
  productId: { type: mongoose.Schema.Types.ObjectId, ref: 'Product', required: true },
  name: { type: String, required: true },
  image: { type: String, required: true },
  emoji: { type: String },
  accent: { type: String },
  price: { type: Number, required: true },
  color: { type: String },
  size: { type: String },
  material: { type: String },
  quantity: { type: Number, required: true }
}, { _id: false });

const OrderAddressSchema = new mongoose.Schema({
  name: { type: String, required: true },
  phone: { type: String, required: true },
  street: { type: String, required: true },
  city: { type: String, required: true },
  state: { type: String, required: true },
  zipCode: { type: String, required: true },
  country: { type: String, default: 'India' }
}, { _id: false });

const TrackingHistorySchema = new mongoose.Schema({
  status: {
    type: String,
    enum: ['Pending', 'Confirmed', 'Processing', 'Packed', 'Shipped', 'Out for Delivery', 'Delivered', 'Cancelled'],
    required: true
  },
  timestamp: { type: Date, default: Date.now },
  comment: { type: String }
}, { _id: false });

const OrderSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  items: [OrderItemSchema],
  shippingAddress: { type: OrderAddressSchema, required: true },
  totalAmount: { type: Number, required: true },
  paymentStatus: { type: String, enum: ['Pending', 'Completed', 'Failed'], default: 'Pending' },
  orderStatus: {
    type: String,
    enum: ['Pending', 'Confirmed', 'Processing', 'Packed', 'Shipped', 'Out for Delivery', 'Delivered', 'Cancelled'],
    default: 'Pending'
  },
  trackingHistory: [TrackingHistorySchema]
}, { timestamps: true });

// Pre-save to auto-initialize tracking history on order creation
OrderSchema.pre('save', function (next) {
  if (this.isNew && this.trackingHistory.length === 0) {
    this.trackingHistory.push({
      status: this.orderStatus,
      timestamp: new Date(),
      comment: 'Order placed successfully and is pending confirmation.'
    });
  }
  next();
});

export const Order = mongoose.model('Order', OrderSchema);
