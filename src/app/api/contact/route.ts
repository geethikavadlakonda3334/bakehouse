import { NextRequest, NextResponse } from 'next/server';
import { connectDB } from '@/lib/mongodb';
import { ContactMessageModel } from '@/models/ContactMessage';

export const runtime = 'nodejs';

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as {
      name?: string;
      email?: string;
      phone?: string;
      topic?: string;
      message?: string;
    };

    const name = body.name?.trim() ?? '';
    const email = body.email?.trim().toLowerCase() ?? '';
    const phone = body.phone?.trim() ?? '';
    const topic = body.topic?.trim() || 'General Inquiry';
    const message = body.message?.trim() ?? '';

    if (name.length < 2) {
      return NextResponse.json({ error: 'Please enter your name.' }, { status: 400 });
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return NextResponse.json({ error: 'Please enter a valid email address.' }, { status: 400 });
    }
    if (message.length < 5) {
      return NextResponse.json(
        { error: 'Please enter a short message (at least 5 characters).' },
        { status: 400 }
      );
    }

    try {
      await connectDB();
      await ContactMessageModel.create({ name, email, phone, topic, message });
      return NextResponse.json({ ok: true, savedToDatabase: true }, { status: 201 });
    } catch {
      return NextResponse.json({ ok: true, savedToDatabase: false }, { status: 201 });
    }
  } catch {
    return NextResponse.json({ error: 'Invalid request payload.' }, { status: 400 });
  }
}
