'use client';
import React, { useState } from "react";
import { useRouter } from "next/navigation";

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const router = useRouter();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) return;

    try {
      setLoading(true);
      setError(null);

      // Hardcoded admin credentials
      if (email === "swikrit123@gmail.com" && password === "123456789") {
        const adminUser = {
          id: -1,
          name: "Admin",
          email,
          role: "admin",
          created_at: new Date().toISOString(),
        };
        if (typeof window !== "undefined") {
          window.localStorage.setItem("currentUser", JSON.stringify(adminUser));
        }
        router.push("/admin");
        return;
      }

      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });

      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        setError(data?.error || "Invalid email or password");
        setLoading(false);
        return;
      }

      const user = await res.json();
      if (typeof window !== "undefined") {
        window.localStorage.setItem("currentUser", JSON.stringify(user));
      }

      router.push("/");
    } catch (err) {
      console.error("Login failed", err);
      setError("Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ maxWidth: 420, margin: "0 auto", padding: "1.5rem" }}>
      <h2 style={{ fontSize: "1.8rem", marginBottom: "0.5rem" }}>Login</h2>
      <p style={{ fontSize: "0.9rem", opacity: 0.85, marginBottom: "1.25rem" }}>
        Enter your details to access your orders and saved addresses.
      </p>
      <p style={{ fontSize: "0.85rem", opacity: 0.8, marginBottom: "0.75rem" }}>
        Don&apos;t have an account? <a href="/register" style={{ color: "#2563eb" }}>Register</a>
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
          {loading ? "Logging in..." : "Login"}
        </button>
      </form>
    </div>
  );
}
