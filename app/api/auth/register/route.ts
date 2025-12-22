import { NextRequest, NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import db from "@/app/lib/db";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { name, email, password } = body ?? {};

    if (!name || !email || !password) {
      return NextResponse.json(
        { error: "Name, email and password are required" },
        { status: 400 }
      );
    }

    // Check if a user with this email already exists
    const [existingRows] = await db.query(
      "SELECT id FROM users WHERE email = ?",
      [email]
    );
    const existing = Array.isArray(existingRows) && existingRows.length > 0;
    if (existing) {
      return NextResponse.json(
        { error: "A user with this email already exists" },
        { status: 409 }
      );
    }

    if (typeof password !== "string" || password.length < 6) {
      return NextResponse.json(
        { error: "Password must be at least 6 characters" },
        { status: 400 }
      );
    }

    const passwordHash = await bcrypt.hash(password, 10);

    // Insert new user using your users table schema.
    // Table: users(id, name, email, password, role, created_at)
    const [result]: any = await db.execute(
      "INSERT INTO users (name, email, password) VALUES (?, ?, ?)",
      [name, email.toLowerCase(), passwordHash]
    );

    const insertedId = result?.insertId;

    // Fetch the created user to return minimal safe fields
    const [rows]: any = await db.query(
      "SELECT id, name, email, role, created_at FROM users WHERE id = ?",
      [insertedId]
    );
    const user = Array.isArray(rows) && rows.length > 0 ? rows[0] : null;

    return NextResponse.json(user, { status: 201 });
  } catch (error) {
    console.error("POST /api/auth/register failed", error);
    return NextResponse.json(
      { error: "Failed to register user" },
      { status: 500 }
    );
  }
}
