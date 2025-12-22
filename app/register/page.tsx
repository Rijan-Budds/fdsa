'use client';
import React, { useState } from "react";
import Link from "next/link";

export default function RegisterPage() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !email || !password) return;

    try {
      setLoading(true);
      setError(null);

      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, password }),
      });

      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        setError(data?.error || "Failed to register. Please try again.");
        setLoading(false);
        return;
      }

      setSubmitted(true);
    } catch (err) {
      console.error("Register request failed", err);
      setError("Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  if (submitted) {
    return (
      <div style={{ maxWidth: 420, margin: "0 auto", padding: "1.5rem" }}>
        <h2 style={{ fontSize: "1.8rem", marginBottom: "1rem" }}>Account created</h2>
        <p>Your account has been created (demo only). You can now login.</p>
        <p style={{ marginTop: "1rem" }}>
          <Link href="/login" style={{ color: "#2563eb" }}>
            Go to login
          </Link>
        </p>
      </div>
    );
  }

  return (
    <div style={{ maxWidth: 420, margin: "0 auto", padding: "1.5rem" }}>
      <h2 style={{ fontSize: "1.8rem", marginBottom: "0.5rem" }}>Register</h2>
      <p style={{ fontSize: "0.9rem", opacity: 0.85, marginBottom: "1.25rem" }}>
        Create a new account to save your details and view your orders.
      </p>
      {error && (
        <p style={{ color: "#b91c1c", fontSize: "0.85rem", marginBottom: "0.75rem" }}>
          {error}
        </p>
      )}

      <form onSubmit={handleSubmit} style={{ display: "grid", gap: "0.75rem" }}>
        <div>
          <label
            style={{ display: "block", fontSize: "0.9rem", marginBottom: "0.25rem" }}
          >
            Name
          </label>
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            style={{
              width: "100%",
              padding: "0.4rem 0.6rem",
              borderRadius: 6,
              border: "1px solid #d1d5db",
            }}
            required
          />
        </div>

        <div>
          <label
            style={{ display: "block", fontSize: "0.9rem", marginBottom: "0.25rem" }}
          >
            Email
          </label>
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            style={{
              width: "100%",
              padding: "0.4rem 0.6rem",
              borderRadius: 6,
              border: "1px solid #d1d5db",
            }}
            required
          />
        </div>

        <div>
          <label
            style={{ display: "block", fontSize: "0.9rem", marginBottom: "0.25rem" }}
          >
            Password
          </label>
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            style={{
              width: "100%",
              padding: "0.4rem 0.6rem",
              borderRadius: 6,
              border: "1px solid #d1d5db",
            }}
            required
          />
        </div>

        <button
          type="submit"
          disabled={loading}
          className="button-primary"
          style={{
            marginTop: "0.5rem",
            padding: "0.75rem 1.5rem",
            borderRadius: 9999,
            border: "none",
            backgroundColor: loading ? "#9ca3af" : "#16a34a",
            color: "white",
            fontWeight: 600,
            cursor: loading ? "default" : "pointer",
          }}
        >
          {loading ? "Creating..." : "Create account"}
        </button>
      </form>

      <p style={{ fontSize: "0.85rem", opacity: 0.8, marginTop: "0.75rem" }}>
        Already have an account? {" "}
        <Link href="/login" style={{ color: "#2563eb" }}>
          Login
        </Link>
      </p>
    </div>
  );
}
