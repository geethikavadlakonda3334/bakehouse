import mongoose, { Model, Schema, Types } from 'mongoose';

export interface IOrderItem {
  productId: string;
  shortName: string;
  category: string;
  weight: string;
  eggless: boolean;
  cakeMessage: string;
  unitPrice: number;
  quantity: number;
}

export interface IOrder {
  orderNumber: string;
  userId?: Types.ObjectId | null;
  customerName: string;
  mobile: string;
  address: string;
  pinCode: string;
  deliveryDate: string;
  timeSlot: string;
  paymentMethod: 'UPI' | 'Card' | 'Cash on Delivery';
  items: IOrderItem[];
  subtotal: number;
  discount: number;
  deliveryCost: number;
  total: number;
  couponCode?: string | null;
  status: 'confirmed' | 'preparing' | 'out-for-delivery' | 'delivered';
  createdAt: Date;
  updatedAt: Date;
}

const OrderItemSchema = new Schema<IOrderItem>(
  {
    productId: { type: String, required: true },
    shortName: { type: String, required: true },
    category: { type: String, required: true },
    weight: { type: String, required: true },
    eggless: { type: Boolean, default: true },
    cakeMessage: { type: String, default: '' },
    unitPrice: { type: Number, required: true },
    quantity: { type: Number, required: true, min: 1 },
  },
  { _id: false }
);

const OrderSchema = new Schema<IOrder>(
  {
    orderNumber: { type: String, required: true, unique: true },
    userId: { type: Schema.Types.ObjectId, ref: 'User', default: null },
    customerName: { type: String, required: true, trim: true },
    mobile: { type: String, required: true },
    address: { type: String, required: true, trim: true },
    pinCode: { type: String, required: true },
    deliveryDate: { type: String, required: true },
    timeSlot: { type: String, required: true },
    paymentMethod: {
      type: String,
      required: true,
      enum: ['UPI', 'Card', 'Cash on Delivery'],
    },
    items: { type: [OrderItemSchema], required: true },
    subtotal: { type: Number, required: true },
    discount: { type: Number, default: 0 },
    deliveryCost: { type: Number, default: 0 },
    total: { type: Number, required: true },
    couponCode: { type: String, default: null },
    status: {
      type: String,
      enum: ['confirmed', 'preparing', 'out-for-delivery', 'delivered'],
      default: 'confirmed',
    },
  },
  { timestamps: true }
);

export const OrderModel: Model<IOrder> =
  (mongoose.models.Order as Model<IOrder>) || mongoose.model<IOrder>('Order', OrderSchema);
