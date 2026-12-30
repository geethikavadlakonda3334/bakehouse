import { NextResponse } from 'next/server';
import { connectDB } from '@/lib/mongodb';
import { ReviewModel } from '@/models/Review';
import { SAMPLE_REVIEWS } from '@/data/reviews';

export const runtime = 'nodejs';

let reviewsSynced = false;

async function ensureReviewsSeeded() {
  if (reviewsSynced) return;
  const count = await ReviewModel.countDocuments();
  if (count === 0) {
    await ReviewModel.insertMany(
      SAMPLE_REVIEWS.map((r) => ({
        id: r.id,
        name: r.name,
        city: r.city,
        avatarBg: r.avatarBg,
        initials: r.initials,
        rating: r.rating,
        productTag: r.productTag,
        shortText: r.shortText,
        fullText: r.fullText,
        likes: r.initialLikes,
        isSample: true,
      }))
    );
  }
  reviewsSynced = true;
}

export async function GET() {
  try {
    await connectDB();
    await ensureReviewsSeeded();

    const docs = await ReviewModel.find({}).sort({ id: 1 }).lean();
    const reviews = docs.map((d) => ({
      id: d.id,
      name: d.name,
      city: d.city,
      avatarBg: d.avatarBg,
      initials: d.initials,
      rating: d.rating,
      productTag: d.productTag,
      shortText: d.shortText,
      fullText: d.fullText,
      initialLikes: d.likes,
      isSample: true as const,
    }));

    return NextResponse.json(
      { reviews, source: 'mongodb' },
      {
        headers: {
          'Cache-Control': 'public, s-maxage=60, stale-while-revalidate=300',
        },
      }
    );
  } catch {
    return NextResponse.json({ reviews: SAMPLE_REVIEWS, source: 'seed-fallback' });
  }
}
