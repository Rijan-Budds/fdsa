import { NextResponse } from "next/server";
import db from "@/app/lib/db";

export async function GET() {
  const [rows]: any = await db.query(
    "SELECT id, name, email, role, created_at FROM users ORDER BY created_at DESC"
  );
  return NextResponse.json(rows ?? []);
}
