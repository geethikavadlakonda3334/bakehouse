import { NextRequest, NextResponse } from 'next/server';
import { connectDB } from '@/lib/mongodb';
import { ReviewModel } from '@/models/Review';

export const runtime = 'nodejs';

export async function POST(
  req: NextRequest,
  context: { params: { id: string } }
) {
  try {
    const { id } = context.params;
    const body = (await req.json().catch(() => ({}))) as { delta?: number };
    const delta = body.delta === -1 ? -1 : 1;

    await connectDB();
    const updated = await ReviewModel.findOneAndUpdate(
      { id },
      { $inc: { likes: delta } },
      { new: true }
    ).lean();

    if (!updated) {
      return NextResponse.json({ error: 'Review not found' }, { status: 404 });
    }

    return NextResponse.json({ id: updated.id, likes: updated.likes });
  } catch {
    return NextResponse.json({ ok: false, fallback: true }, { status: 200 });
  }
}
