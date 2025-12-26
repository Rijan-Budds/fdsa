"use client";
import Link from "next/link";
import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useSearch } from "../SearchContext";
import CartDrawer from "./CartDrawer";
import { useCart } from "../CartContext";

type CurrentUser = {
  id: number;
  name: string;
  email: string;
  role?: string;
  created_at?: string;
};

const Header: React.FC = () => {
  const { query, setQuery } = useSearch();
  const { items } = useCart();
  const itemCount = items.reduce((sum, item) => sum + item.quantity, 0);
  const [cartOpen, setCartOpen] = useState(false);
  const [user, setUser] = useState<CurrentUser | null>(null);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const router = useRouter();

  useEffect(() => {
    if (typeof window === "undefined") return;
    const raw = window.localStorage.getItem("currentUser");
    if (!raw) {
      setUser(null);
      return;
    }
    try {
      const parsed = JSON.parse(raw);
      setUser(parsed);
    } catch {
      setUser(null);
    }
  }, []);

  const handleLogout = () => {
    if (typeof window !== "undefined") {
      window.localStorage.removeItem("currentUser");
    }
    setUser(null);
    setUserMenuOpen(false);
    router.push("/");
  };

  return (
    <header
      style={{
        position: "sticky",
        top: 0,
        zIndex: 30,
        margin: "0 0 0.5rem 0",
        padding: "1rem 1.5rem",
        boxShadow: "0 4px 10px rgba(0,0,0,0.12)",
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
        gap: "1rem",
        backgroundColor: "white",
        borderRadius: "0 0 1rem 1rem",
        flexWrap: "wrap",
      }}
    >
      {/* Logo / brand */}
      <Link href="/" style={{ textDecoration: "none", color: "inherit" }}>
        <div style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
          <span
            aria-hidden="true"
            style={{
              width: 32,
              height: 32,
              borderRadius: 9999,
              background:
                "linear-gradient(135deg, #16a34a 0%, #22c55e 50%, #84cc16 100%)",
              display: "inline-flex",
              alignItems: "center",
              justifyContent: "center",
              color: "white",
              fontSize: 16,
              fontWeight: 700,
              boxShadow: "0 2px 6px rgba(0,0,0,0.25)",
            }}
          >
            FO
          </span>
          <div>
            <div
              style={{
                fontSize: "1.1rem",
                fontWeight: 700,
                lineHeight: 1.1,
              }}
            >
              Food Ordering
            </div>
            <div
              style={{
                fontSize: "0.75rem",
                color: "#6b7280",
              }}
            >
              Online delivery
            </div>
          </div>
        </div>
      </Link>

      {/* Search bar */}
      <div
        style={{
          flex: 1,
          minWidth: 220,
          maxWidth: 420,
        }}
      >
        <label
          style={{
            display: "flex",
            alignItems: "center",
            gap: "0.4rem",
            padding: "0.35rem 0.75rem",
            borderRadius: 9999,
            backgroundColor: "#f3f4f6",
            border: "1px solid #e5e7eb",
          }}
        >
          <span aria-hidden="true" style={{ display: "inline-flex" }}>
            <svg
              width="18"
              height="18"
              viewBox="0 0 24 24"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
            >
              <circle
                cx="11"
                cy="11"
                r="6"
                stroke="#6b7280"
                strokeWidth="2"
              />
              <line
                x1="15.5"
                y1="15.5"
                x2="20"
                y2="20"
                stroke="#6b7280"
                strokeWidth="2"
                strokeLinecap="round"
              />
            </svg>
          </span>
          <input
            type="search"
            placeholder="Search dishes..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            style={{
              border: "none",
              outline: "none",
              background: "transparent",
              width: "100%",
              fontSize: "0.9rem",
            }}
          />
        </label>
      </div>

      {/* Navigation with icons */}
      <nav
        style={{
          fontSize: "0.95rem",
          display: "flex",
          gap: "1rem",
          alignItems: "center",
          flexWrap: "wrap",
        }}
      >
        <Link
          href="/"
          style={{
            display: "flex",
            alignItems: "center",
            gap: "0.25rem",
            textDecoration: "none",
            color: "inherit",
          }}
        >
          <svg
            width="18"
            height="18"
            viewBox="0 0 24 24"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            <path
              d="M4 11L12 4L20 11V20H14V14H10V20H4V11Z"
              stroke="#4b5563"
              strokeWidth="2"
              strokeLinejoin="round"
            />
          </svg>
          <span>Home</span>
        </Link>
        <Link
          href="/#menu"
          style={{
            display: "flex",
            alignItems: "center",
            gap: "0.25rem",
            textDecoration: "none",
            color: "inherit",
          }}
        >
          <svg
            width="18"
            height="18"
            viewBox="0 0 24 24"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            <path
              d="M4 6H20M4 12H20M4 18H12"
              stroke="#4b5563"
              strokeWidth="2"
              strokeLinecap="round"
            />
          </svg>
          <span>Menu</span>
        </Link>
        <button
          type="button"
          onClick={() => setCartOpen(true)}
          style={{
            display: "flex",
            alignItems: "center",
            gap: "0.25rem",
            border: "none",
            background: "transparent",
            cursor: "pointer",
            padding: 0,
          }}
        >
          <svg
            width="18"
            height="18"
            viewBox="0 0 24 24"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            <path
              d="M4 5H6L7 14H18L20 8H8"
              stroke="#4b5563"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <circle cx="9" cy="18" r="1.5" fill="#4b5563" />
            <circle cx="17" cy="18" r="1.5" fill="#4b5563" />
          </svg>
          <span>Cart</span>
          {itemCount > 0 && (
            <span
              style={{
                minWidth: 16,
                padding: "0 4px",
                borderRadius: 9999,
                backgroundColor: "#ef4444",
                color: "white",
                fontSize: "0.7rem",
                lineHeight: 1.4,
                fontWeight: 600,
                textAlign: "center",
              }}
            >
              {itemCount}
            </span>
          )}
        </button>
        <Link
          href="/checkout"
          style={{
            display: "flex",
            alignItems: "center",
            gap: "0.25rem",
            textDecoration: "none",
            color: "inherit",
          }}
        >
          <svg
            width="18"
            height="18"
            viewBox="0 0 24 24"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            <rect
              x="3"
              y="6"
              width="18"
              height="12"
              rx="2"
              stroke="#4b5563"
              strokeWidth="2"
            />
            <line
              x1="3"
              y1="10"
              x2="21"
              y2="10"
              stroke="#4b5563"
              strokeWidth="2"
            />
            <line
              x1="8"
              y1="15"
              x2="12"
              y2="15"
              stroke="#4b5563"
              strokeWidth="2"
              strokeLinecap="round"
            />
          </svg>
          <span>Checkout</span>
        </Link>
        {user ? (
          <div style={{ position: "relative" }}>
            <button
              type="button"
              onClick={() => setUserMenuOpen((open) => !open)}
              style={{
                display: "flex",
                alignItems: "center",
                gap: "0.25rem",
                border: "none",
                background: "transparent",
                cursor: "pointer",
                padding: 0,
              }}
            >
              <svg
                width="18"
                height="18"
                viewBox="0 0 24 24"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
              >
                <circle
                  cx="12"
                  cy="9"
                  r="3.5"
                  stroke="#4b5563"
                  strokeWidth="2"
                />
                <path
                  d="M6 19C6.8 16.5 9.2 15 12 15C14.8 15 17.2 16.5 18 19"
                  stroke="#4b5563"
                  strokeWidth="2"
                  strokeLinecap="round"
                />
              </svg>
              <span>{user.name || user.email}</span>
              <span aria-hidden="true">▾</span>
            </button>
            {userMenuOpen && (
              <div
                style={{
                  position: "absolute",
                  right: 0,
                  marginTop: "0.4rem",
                  minWidth: 160,
                  borderRadius: 8,
                  backgroundColor: "white",
                  boxShadow: "0 8px 20px rgba(0,0,0,0.12)",
                  padding: "0.35rem 0",
                  zIndex: 50,
                }}
              >
                {user.role === "admin" && (
                  <button
                    type="button"
                    onClick={() => {
                      setUserMenuOpen(false);
                      router.push("/admin");
                    }}
                    style={{
                      width: "100%",
                      textAlign: "left",
                      padding: "0.4rem 0.9rem",
                      border: "none",
                      background: "transparent",
                      cursor: "pointer",
                      fontSize: "0.9rem",
                    }}
                  >
                    Admin dashboard
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => {
                    setUserMenuOpen(false);
                    router.push("/profile");
                  }}
                  style={{
                    width: "100%",
                    textAlign: "left",
                    padding: "0.4rem 0.9rem",
                    border: "none",
                    background: "transparent",
                    cursor: "pointer",
                    fontSize: "0.9rem",
                  }}
                >
                  Profile
                </button>
                <button
                  type="button"
                  onClick={handleLogout}
                  style={{
                    width: "100%",
                    textAlign: "left",
                    padding: "0.4rem 0.9rem",
                    border: "none",
                    background: "transparent",
                    cursor: "pointer",
                    fontSize: "0.9rem",
                    color: "#b91c1c",
                  }}
                >
                  Logout
                </button>
              </div>
            )}
          </div>
        ) : (
          <Link
            href="/login"
            style={{
              display: "flex",
              alignItems: "center",
              gap: "0.25rem",
              textDecoration: "none",
              color: "inherit",
            }}
          >
            <svg
              width="18"
              height="18"
              viewBox="0 0 24 24"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
            >
              <circle
                cx="12"
                cy="9"
                r="3.5"
                stroke="#4b5563"
                strokeWidth="2"
              />
              <path
                d="M6 19C6.8 16.5 9.2 15 12 15C14.8 15 17.2 16.5 18 19"
                stroke="#4b5563"
                strokeWidth="2"
                strokeLinecap="round"
              />
            </svg>
            <span>Login</span>
          </Link>
        )}
      </nav>
      <CartDrawer open={cartOpen} onClose={() => setCartOpen(false)} />
    </header>
  );
};

export default Header;
