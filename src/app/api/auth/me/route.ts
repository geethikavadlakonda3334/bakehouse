import { NextResponse } from 'next/server';
import { connectDB } from '@/lib/mongodb';
import { getServerSession } from '@/lib/auth';
import { UserModel } from '@/models/User';

export const runtime = 'nodejs';

export async function GET() {
  const session = await getServerSession();
  if (!session) {
    return NextResponse.json({ user: null });
  }

  try {
    await connectDB();
    const user = await UserModel.findById(session.userId).lean();
    if (!user) {
      return NextResponse.json({ user: null });
    }
    return NextResponse.json({
      user: {
        id: user._id.toString(),
        name: user.name,
        email: user.email,
        wishlist: user.wishlist,
      },
    });
  } catch {
    return NextResponse.json({
      user: {
        id: session.userId,
        name: session.name,
        email: session.email,
        wishlist: [],
      },
    });
  }
}
