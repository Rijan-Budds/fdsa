import { NextResponse } from "next/server";
import db from "@/app/lib/db";

export async function GET() {
  try {
    const [rows]: any = await db.query(
      "SELECT id, name, description, price, category, is_veg, image_url FROM products ORDER BY id DESC"
    );
    return NextResponse.json(rows ?? []);
  } catch (error) {
    console.error("GET /api/products failed", error);
    return NextResponse.json(
      { error: "Failed to load products" },
      { status: 500 }
    );
  }
}
