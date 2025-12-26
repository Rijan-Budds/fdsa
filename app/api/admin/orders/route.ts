import { NextResponse } from "next/server";
import db from "@/app/lib/db";

// Assumes tables like:
// CREATE TABLE orders (
//   id INT AUTO_INCREMENT PRIMARY KEY,
//   user_id INT NULL,
//   customer_name VARCHAR(100),
//   customer_phone VARCHAR(50),
//   customer_address VARCHAR(255),
//   total INT NOT NULL,
//   created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
// );
//
// CREATE TABLE order_items (
//   id INT AUTO_INCREMENT PRIMARY KEY,
//   order_id INT NOT NULL,
//   product_id INT NULL,
//   name VARCHAR(150) NOT NULL,
//   price INT NOT NULL,
//   quantity INT NOT NULL
// );

export async function GET() {
  try {
    const [orderRows]: any = await db.query(
      `SELECT o.*, u.name AS user_name, u.email AS user_email
       FROM orders o
       LEFT JOIN users u ON o.user_id = u.id
       ORDER BY o.created_at DESC
       LIMIT 100`
    );

    if (!Array.isArray(orderRows) || orderRows.length === 0) {
      return NextResponse.json([]);
    }

    const orderIds = orderRows.map((o: any) => o.id);

    const [itemRows]: any = await db.query(
      `SELECT * FROM order_items WHERE order_id IN (${orderIds
        .map(() => "?")
        .join(",")})`,
      orderIds
    );

    const itemsByOrderId: Record<number, any[]> = {};
    if (Array.isArray(itemRows)) {
      for (const item of itemRows) {
        if (!itemsByOrderId[item.order_id]) itemsByOrderId[item.order_id] = [];
        itemsByOrderId[item.order_id].push(item);
      }
    }

    const result = orderRows.map((o: any) => ({
      ...o,
      items: itemsByOrderId[o.id] ?? [],
    }));

    return NextResponse.json(result);
  } catch (error) {
    console.error("GET /api/admin/orders failed", error);
    return NextResponse.json(
      { error: "Failed to load orders" },
      { status: 500 }
    );
  }
}
