import { NextRequest, NextResponse } from 'next/server';
import dbConnect from '@/lib/mongodb';
import KhachThue from '@/models/KhachThue';
import NguoiDung from '@/models/NguoiDung';

export async function POST(request: NextRequest) {
  try {
    await dbConnect();
    const { email } = await request.json();
    const normalizedEmail = email ? String(email).trim().toLowerCase() : '';

    if (!normalizedEmail) {
      return NextResponse.json({ exists: false });
    }

    const [existingKhach, existingUser] = await Promise.all([
      KhachThue.findOne({ email: normalizedEmail }).select('_id'),
      NguoiDung.findOne({ email: normalizedEmail }).select('_id'),
    ]);

    return NextResponse.json({
      exists: Boolean(existingKhach || existingUser),
    });
  } catch (error) {
    console.error('Error checking email:', error);
    return NextResponse.json({ exists: false });
  }
}
