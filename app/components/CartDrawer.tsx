'use client';
import React from "react";
import Link from "next/link";
import { useCart } from "../CartContext";

type CartDrawerProps = {
  open: boolean;
  onClose: () => void;
};

const CartDrawer: React.FC<CartDrawerProps> = ({ open, onClose }) => {
  const { items, removeItem, clearCart } = useCart();

  const total = items.reduce((sum, item) => sum + item.price * item.quantity, 0);

  if (!open) return null;

  return (
    <div
      style={{
        position: "fixed",
        inset: 0,
        zIndex: 40,
        display: "flex",
        justifyContent: "flex-end",
        backgroundColor: "rgba(0,0,0,0.35)",
      }}
      onClick={onClose}
    >
      <aside
        onClick={(e) => e.stopPropagation()}
        style={{
          width: "50%",
          maxWidth: 480,
          minWidth: 280,
          height: "100%",
          backgroundColor: "rgba(255,255,255,0.92)",
          backdropFilter: "blur(6px)",
          boxShadow: "-4px 0 20px rgba(0,0,0,0.15)",
          padding: "1rem",
          display: "flex",
          flexDirection: "column",
          gap: "0.75rem",
        }}
      >
        <header
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            marginBottom: "0.25rem",
          }}
        >
          <h2 style={{ fontSize: "1.1rem", fontWeight: 600 }}>Your Cart</h2>
          <button
            onClick={onClose}
            style={{
              border: "none",
              background: "transparent",
              cursor: "pointer",
              fontSize: "1.1rem",
            }}
          >
            ×
          </button>
        </header>

        {items.length === 0 ? (
          <p style={{ fontSize: "0.9rem", opacity: 0.8 }}>
            Your cart is empty. Add some items from the menu.
          </p>
        ) : (
          <>
            <div
              style={{
                flexGrow: 1,
                overflowY: "auto",
                paddingRight: "0.25rem",
              }}
            >
              <ul
                style={{
                  listStyle: "none",
                  padding: 0,
                  margin: 0,
                  display: "grid",
                  gap: "0.5rem",
                }}
              >
                {items.map((item) => (
                  <li
                    key={item.id}
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                      padding: "0.4rem 0",
                      borderBottom: "1px solid rgba(0,0,0,0.05)",
                    }}
                  >
                    <div>
                      <div style={{ fontSize: "0.95rem", fontWeight: 500 }}>
                        {item.name}
                      </div>
                      <div
                        style={{
                          fontSize: "0.85rem",
                          opacity: 0.8,
                        }}
                      >
                        रु {item.price} × {item.quantity} = रु {item.price * item.quantity}
                      </div>
                    </div>
                    <button
                      onClick={() => removeItem(item.id)}
                      style={{
                        border: "none",
                        background: "transparent",
                        color: "#ef4444",
                        fontSize: "0.8rem",
                        cursor: "pointer",
                      }}
                    >
                      Remove
                    </button>
                  </li>
                ))}
              </ul>

              <div style={{ marginTop: 0 }}>
                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    marginBottom: "0.5rem",
                    fontSize: "0.95rem",
                    fontWeight: 600,
                  }}
                >
                  <span>Total</span>
                  <span>रु {total}</span>
                </div>
                <div
                  style={{
                    display: "flex",
                    flexDirection: "column",
                    gap: 0,
                  }}
                >
                  <button
                    onClick={clearCart}
                    style={{
                      padding: "0.45rem 0.6rem",
                      borderRadius: 9999,
                      border: "1px solid #9ca3af",
                      backgroundColor: "white",
                      cursor: "pointer",
                      fontSize: "0.85rem",
                      marginBottom: "0.25rem",
                    }}
                  >
                    Clear
                  </button>
                  <Link
                    href="/checkout"
                    onClick={onClose}
                    className="button-primary"
                    style={{
                      textAlign: "center",
                      padding: "0.5rem 0.6rem",
                      borderRadius: 9999,
                      backgroundColor: "#16a34a",
                      color: "white",
                      fontWeight: 600,
                      textDecoration: "none",
                      fontSize: "0.9rem",
                    }}
                  >
                    Checkout
                  </Link>
                </div>
              </div>
            </div>
          </>
        )}
      </aside>
    </div>
  );
};

export default CartDrawer;
