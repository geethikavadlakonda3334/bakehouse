import mongoose, { Model, Schema } from 'mongoose';

export interface IContactMessage {
  name: string;
  email: string;
  phone?: string;
  topic: string;
  message: string;
  createdAt: Date;
}

const ContactMessageSchema = new Schema<IContactMessage>(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, lowercase: true, trim: true },
    phone: { type: String, trim: true, default: '' },
    topic: { type: String, default: 'General Inquiry' },
    message: { type: String, required: true, trim: true },
  },
  { timestamps: true }
);

export const ContactMessageModel: Model<IContactMessage> =
  (mongoose.models.ContactMessage as Model<IContactMessage>) ||
  mongoose.model<IContactMessage>('ContactMessage', ContactMessageSchema);
