import mongoose, { Model, Schema } from 'mongoose';
import type { CakeModelKind, ProductCategory } from '../data/products';

export interface IProduct {
  id: string;
  name: string;
  shortName: string;
  category: ProductCategory;
  basePrice: number;
  baseWeightLabel: string;
  hasWeightOptions: boolean;
  fixedWeightLabel?: string;
  isNewBadge: boolean;
  isEgglessDefault: boolean;
  modelKind: CakeModelKind;
  description: string;
  ingredients: string[];
  calories: string;
  accentColor: string;
  imageUrl?: string;
  sortOrder: number;
}

const ProductSchema = new Schema<IProduct>(
  {
    id: { type: String, required: true, unique: true },
    name: { type: String, required: true },
    shortName: { type: String, required: true },
    category: {
      type: String,
      required: true,
      enum: ['Cakes', 'Pastries', 'Macarons', 'Cupcakes'],
    },
    basePrice: { type: Number, required: true },
    baseWeightLabel: { type: String, required: true },
    hasWeightOptions: { type: Boolean, default: false },
    fixedWeightLabel: { type: String },
    isNewBadge: { type: Boolean, default: false },
    isEgglessDefault: { type: Boolean, default: true },
    modelKind: { type: String, required: true },
    description: { type: String, required: true },
    ingredients: { type: [String], default: [] },
    calories: { type: String, required: true },
    accentColor: { type: String, required: true },
    imageUrl: { type: String },
    sortOrder: { type: Number, default: 0 },
  },
  { timestamps: true }
);

// Clear stale HMR-cached model if new fields like imageUrl were added
if (mongoose.models.Product && !mongoose.models.Product.schema.path('imageUrl')) {
  mongoose.deleteModel('Product');
}

export const ProductModel: Model<IProduct> =
  (mongoose.models.Product as Model<IProduct>) ||
  mongoose.model<IProduct>('Product', ProductSchema);
