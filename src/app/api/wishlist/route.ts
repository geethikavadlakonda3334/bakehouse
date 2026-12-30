import { NextRequest, NextResponse } from 'next/server';
import { connectDB } from '@/lib/mongodb';
import { getServerSession } from '@/lib/auth';
import { UserModel } from '@/models/User';

export const runtime = 'nodejs';

export async function POST(req: NextRequest) {
  const session = await getServerSession();
  if (!session) {
    return NextResponse.json({ synced: false });
  }

  try {
    const body = (await req.json()) as { productId?: string };
    const productId = body.productId?.trim();
    if (!productId) {
      return NextResponse.json({ error: 'productId required' }, { status: 400 });
    }

    await connectDB();
    const user = await UserModel.findById(session.userId);
    if (!user) {
      return NextResponse.json({ synced: false });
    }

    const exists = user.wishlist.includes(productId);
    user.wishlist = exists
      ? user.wishlist.filter((id) => id !== productId)
      : [...user.wishlist, productId];
    await user.save();

    return NextResponse.json({ synced: true, wishlist: user.wishlist });
  } catch {
    return NextResponse.json({ synced: false });
  }
}
