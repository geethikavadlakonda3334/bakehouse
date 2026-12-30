import mongoose, { Model, Schema } from 'mongoose';

export interface INewsletter {
  email: string;
  createdAt: Date;
}

const NewsletterSchema = new Schema<INewsletter>(
  {
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  },
  { timestamps: true }
);

export const NewsletterModel: Model<INewsletter> =
  (mongoose.models.Newsletter as Model<INewsletter>) ||
  mongoose.model<INewsletter>('Newsletter', NewsletterSchema);
