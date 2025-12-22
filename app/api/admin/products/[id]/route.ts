import { NextRequest, NextResponse } from "next/server";
import db from "@/app/lib/db";

export async function PUT(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const id = Number(params.id);
    if (!id) {
      return NextResponse.json({ error: "Invalid id" }, { status: 400 });
    }

    const body = await req.json();
    const { name, description, price, category, is_veg, image_url } = body ?? {};

    if (!name || price == null || !category) {
      return NextResponse.json(
        { error: "Name, price and category are required" },
        { status: 400 }
      );
    }

    await db.execute(
      "UPDATE products SET name = ?, description = ?, price = ?, category = ?, is_veg = ?, image_url = ? WHERE id = ?",
      [
        name,
        description ?? null,
        Number(price),
        category,
        is_veg ? 1 : 0,
        image_url ?? null,
        id,
      ]
    );

    const [rows]: any = await db.query(
      "SELECT id, name, description, price, category, is_veg, image_url FROM products WHERE id = ?",
      [id]
    );

    const product = Array.isArray(rows) && rows.length > 0 ? rows[0] : null;
    return NextResponse.json(product, { status: 200 });
  } catch (error) {
    console.error("PUT /api/admin/products/[id] failed", error);
    return NextResponse.json(
      { error: "Failed to update product" },
      { status: 500 }
    );
  }
}

export async function DELETE(
  _req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const id = Number(params.id);
    if (!id) {
      return NextResponse.json({ error: "Invalid id" }, { status: 400 });
    }

    await db.execute("DELETE FROM products WHERE id = ?", [id]);
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("DELETE /api/admin/products/[id] failed", error);
    return NextResponse.json(
      { error: "Failed to delete product" },
      { status: 500 }
    );
  }
}
