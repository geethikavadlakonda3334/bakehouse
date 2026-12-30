import { NextRequest, NextResponse } from 'next/server';
import { connectDB } from '@/lib/mongodb';
import { ProductModel } from '@/models/Product';
import { PRODUCTS, Product, filterProductsByQuery } from '@/data/products';

export const runtime = 'nodejs';

let productsSynced = false;

async function ensureProductsSeeded() {
  if (productsSynced) return;
  const count = await ProductModel.countDocuments();
  if (count === 0) {
    await ProductModel.insertMany(
      PRODUCTS.map((p, idx) => ({
        id: p.id,
        name: p.name,
        shortName: p.shortName,
        category: p.category,
        basePrice: p.basePrice,
        baseWeightLabel: p.baseWeightLabel,
        hasWeightOptions: p.hasWeightOptions,
        fixedWeightLabel: p.fixedWeightLabel,
        isNewBadge: Boolean(p.isNew),
        isEgglessDefault: Boolean(p.isEgglessDefault),
        modelKind: p.modelKind,
        description: p.description,
        ingredients: p.ingredients,
        calories: p.calories,
        accentColor: p.accentColor,
        imageUrl: p.imageUrl,
        sortOrder: idx,
      }))
    );
  } else {
    // Remove products no longer in the catalog (e.g. removed items) & sync imageUrl updates
    const activeIds = PRODUCTS.map((p) => p.id);
    await ProductModel.deleteMany({ id: { $nin: activeIds } });

    const withImages = PRODUCTS.filter((p) => p.imageUrl);
    await Promise.all(
      withImages.map((p) =>
        ProductModel.updateOne(
          { id: p.id, imageUrl: { $ne: p.imageUrl } },
          { $set: { imageUrl: p.imageUrl } }
        )
      )
    );
  }
  productsSynced = true;
}

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const category = searchParams.get('category');
  const q = searchParams.get('q')?.trim().toLowerCase() ?? '';

  try {
    await connectDB();
    await ensureProductsSeeded();

    const filter: Record<string, unknown> = {};
    if (category && category !== 'All') {
      filter.category = category;
    }

    const docs = await ProductModel.find(filter).sort({ sortOrder: 1 }).lean();
    let mapped: Product[] = docs.map((d) => {
      const fallbackSeed = PRODUCTS.find((p) => p.id === d.id);
      return {
        id: d.id,
        name: d.name,
        shortName: d.shortName,
        category: d.category,
        basePrice: d.basePrice,
        baseWeightLabel: d.baseWeightLabel,
        hasWeightOptions: d.hasWeightOptions,
        fixedWeightLabel: d.fixedWeightLabel,
        isNew: d.isNewBadge,
        isEgglessDefault: d.isEgglessDefault,
        modelKind: d.modelKind,
        description: d.description,
        ingredients: d.ingredients,
        calories: d.calories,
        accentColor: d.accentColor,
        imageUrl: d.imageUrl ?? fallbackSeed?.imageUrl,
      };
    });

    if (q) {
      mapped = filterProductsByQuery(mapped, q);
    }

    return NextResponse.json(
      { products: mapped, source: 'mongodb' },
      {
        headers: {
          'Cache-Control': 'public, s-maxage=60, stale-while-revalidate=300',
        },
      }
    );
  } catch {
    // Graceful fallback when MongoDB is not running locally
    let fallback = PRODUCTS.filter(
      (p) => !category || category === 'All' || p.category === category
    );
    if (q) {
      fallback = filterProductsByQuery(fallback, q);
    }
    return NextResponse.json({ products: fallback, source: 'seed-fallback' });
  }
}
