'use client';
import React, { useEffect, useState } from "react";
import Link from "next/link";

type CurrentUser = {
  id: number;
  name: string;
  email: string;
  role?: string;
  created_at?: string;
};

export default function ProfilePage() {
  const [user, setUser] = useState<CurrentUser | null>(null);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const raw = window.localStorage.getItem("currentUser");
    if (!raw) return;
    try {
      const parsed = JSON.parse(raw);
      setUser(parsed);
    } catch {
      setUser(null);
    }
  }, []);

  if (!user) {
    return (
      <div style={{ maxWidth: 480, margin: "0 auto", padding: "1.5rem" }}>
        <h2 style={{ fontSize: "1.8rem", marginBottom: "1rem" }}>Profile</h2>
        <p>You are not logged in.</p>
        <p style={{ marginTop: "0.75rem" }}>
          <Link href="/login" style={{ color: "#2563eb" }}>
            Go to login
          </Link>
        </p>
      </div>
    );
  }

  return (
    <div style={{ maxWidth: 480, margin: "0 auto", padding: "1.5rem" }}>
      <h2 style={{ fontSize: "1.8rem", marginBottom: "1rem" }}>Your profile</h2>
      <div
        style={{
          border: "1px solid #e5e7eb",
          borderRadius: 12,
          padding: "1rem 1.25rem",
          backgroundColor: "#f9fafb",
          fontSize: "0.95rem",
        }}
      >
        <p>
          <strong>Name:</strong> {user.name}
        </p>
        <p>
          <strong>Email:</strong> {user.email}
        </p>
        {user.role && (
          <p>
            <strong>Role:</strong> {user.role}
          </p>
        )}
        {user.created_at && (
          <p>
            <strong>Joined:</strong> {new Date(user.created_at).toLocaleString()}
          </p>
        )}
      </div>
    </div>
  );
}
