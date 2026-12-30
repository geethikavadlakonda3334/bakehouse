import mongoose, { Model, Schema } from 'mongoose';

export interface IReview {
  id: string;
  name: string;
  city: string;
  avatarBg: string;
  initials: string;
  rating: number;
  productTag: string;
  shortText: string;
  fullText: string;
  likes: number;
  isSample: boolean;
}

const ReviewSchema = new Schema<IReview>(
  {
    id: { type: String, required: true, unique: true },
    name: { type: String, required: true },
    city: { type: String, required: true },
    avatarBg: { type: String, required: true },
    initials: { type: String, required: true },
    rating: { type: Number, required: true, min: 1, max: 5 },
    productTag: { type: String, required: true },
    shortText: { type: String, required: true },
    fullText: { type: String, required: true },
    likes: { type: Number, default: 0 },
    isSample: { type: Boolean, default: true },
  },
  { timestamps: true }
);

export const ReviewModel: Model<IReview> =
  (mongoose.models.Review as Model<IReview>) || mongoose.model<IReview>('Review', ReviewSchema);
