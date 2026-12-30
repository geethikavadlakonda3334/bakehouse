import { NextRequest, NextResponse } from 'next/server';
import { connectDB } from '@/lib/mongodb';
import { NewsletterModel } from '@/models/Newsletter';

export const runtime = 'nodejs';

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as { email?: string };
    const email = body.email?.trim().toLowerCase() ?? '';

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return NextResponse.json(
        { error: 'Please provide a valid email address.' },
        { status: 400 }
      );
    }

    await connectDB();
    await NewsletterModel.findOneAndUpdate(
      { email },
      { email },
      { upsert: true, new: true }
    );

    return NextResponse.json({ ok: true, email, savedToDatabase: true }, { status: 201 });
  } catch {
    return NextResponse.json(
      { ok: true, savedToDatabase: false, message: 'Subscribed (offline fallback)' },
      { status: 200 }
    );
  }
}
