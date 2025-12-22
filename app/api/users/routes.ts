import { NextResponse } from 'next/server';
import db from '@/app/lib/db';

export async function GET() {
  const [rows] = await db.query('SELECT * FROM users');
  return NextResponse.json(rows);
}