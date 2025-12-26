'use client';
import React from "react";
import Link from "next/link";
import { useCart } from "../CartContext";

export default function CartPage() {
  const { items, removeItem, clearCart } = useCart();

  const total = items.reduce((sum, item) => sum + item.price * item.quantity, 0);

  return (
    <div style={{ maxWidth: 800, margin: "0 auto", padding: "1.5rem" }}>
      <h2 style={{ fontSize: "1.8rem", marginBottom: "1rem" }}>Your Cart</h2>

      {items.length === 0 ? (
        <p>Your cart is empty. Go back to the menu and add some items.</p>
      ) : (
        <>
          <ul
            style={{
              listStyle: "none",
              padding: 0,
              marginBottom: "1rem",
              maxHeight: 200,
              overflowY: "auto",
            }}
          >
            {items.map((item) => (
              <li
                key={item.id}
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  padding: "0.5rem 0",
                  borderBottom: "1px solid rgba(0,0,0,0.08)",
                }}
              >
                <div>
                  <div style={{ fontWeight: 600 }}>{item.name}</div>
                  <div style={{ fontSize: "0.9rem", opacity: 0.85 }}>
                    रु {item.price} × {item.quantity} = रु {item.price * item.quantity}
                  </div>
                </div>
                <button
                  onClick={() => removeItem(item.id)}
                  style={{
                    padding: "0.25rem 0.75rem",
                    borderRadius: 9999,
                    border: "1px solid #ef4444",
                    backgroundColor: "white",
                    color: "#ef4444",
                    cursor: "pointer",
                    fontSize: "0.8rem",
                  }}
                >
                  Remove
                </button>
              </li>
            ))}
          </ul>

          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              marginBottom: "1rem",
              paddingTop: "0.5rem",
              borderTop: "1px solid rgba(0,0,0,0.08)",
            }}
          >
            <div style={{ fontWeight: 700, fontSize: "1rem" }}>Total: रु {total}</div>
            <button
              onClick={clearCart}
              style={{
                padding: "0.35rem 0.9rem",
                borderRadius: 9999,
                border: "1px solid #9ca3af",
                backgroundColor: "white",
                cursor: "pointer",
                fontSize: "0.85rem",
              }}
            >
              Clear cart
            </button>
          </div>

          <Link
            href="/checkout"
            className="button-primary"
            style={{
              display: "inline-block",
              padding: "0.75rem 1.5rem",
              borderRadius: 9999,
              backgroundColor: "#16a34a",
              color: "white",
              fontWeight: 600,
              textDecoration: "none",
            }}
          >
            Go to checkout
          </Link>
        </>
      )}
    </div>
  );
}