import { NextRequest, NextResponse } from "next/server";
import db from "@/app/lib/db";

// Assumes a `products` table like:
// CREATE TABLE products (
//   id INT AUTO_INCREMENT PRIMARY KEY,
//   name VARCHAR(150) NOT NULL,
//   description TEXT,
//   price INT NOT NULL,
//   category VARCHAR(50) NOT NULL,
//   is_veg TINYINT(1) NOT NULL DEFAULT 1,
//   image_url VARCHAR(500)
// );

export async function GET() {
  try {
    const [rows]: any = await db.query(
      "SELECT id, name, description, price, category, is_veg, image_url FROM products ORDER BY id DESC"
    );
    return NextResponse.json(rows ?? []);
  } catch (error) {
    console.error("GET /api/admin/products failed", error);
    return NextResponse.json(
      { error: "Failed to load products" },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { name, description, price, category, is_veg, image_url } = body ?? {};

    if (!name || price == null || !category) {
      return NextResponse.json(
        { error: "Name, price and category are required" },
        { status: 400 }
      );
    }

    const [result]: any = await db.execute(
      "INSERT INTO products (name, description, price, category, is_veg, image_url) VALUES (?, ?, ?, ?, ?, ?)",
      [
        name,
        description ?? null,
        Number(price),
        category,
        is_veg ? 1 : 0,
        image_url ?? null,
      ]
    );

    const insertedId = result?.insertId;
    const [rows]: any = await db.query(
      "SELECT id, name, description, price, category, is_veg, image_url FROM products WHERE id = ?",
      [insertedId]
    );

    const product = Array.isArray(rows) && rows.length > 0 ? rows[0] : null;
    return NextResponse.json(product, { status: 201 });
  } catch (error) {
    console.error("POST /api/admin/products failed", error);
    return NextResponse.json(
      { error: "Failed to create product" },
      { status: 500 }
    );
  }
}
