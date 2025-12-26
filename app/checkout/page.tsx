'use client';
import React, { useState } from "react";
import { useCart } from "../CartContext";

type CheckoutOrderItem = {
  id: number;
  name: string;
  price: number;
  quantity: number;
};

type CheckoutOrder = {
  id: string;
  items: CheckoutOrderItem[];
  total: number;
  createdAt: string;
  customer: {
    name: string;
    address: string;
    phone: string;
  };
};

export default function CheckoutPage() {
  const { items, clearCart } = useCart();
  const [name, setName] = useState("");
  const [address, setAddress] = useState("");
  const [phone, setPhone] = useState("");
  const [submitted, setSubmitted] = useState(false);

  const total = items.reduce((sum, item) => sum + item.price * item.quantity, 0);

  const persistOrder = () => {
    if (items.length === 0 || !total) return;

    const order: CheckoutOrder = {
      id: Date.now().toString(),
      items: items.map((item) => ({
        id: item.id,
        name: item.name,
        price: item.price,
        quantity: item.quantity,
      })),
      total,
      createdAt: new Date().toISOString(),
      customer: { name, address, phone },
    };

    try {
      const existingRaw =
        typeof window !== "undefined" ? localStorage.getItem("orders") : null;
      const existing: CheckoutOrder[] = existingRaw
        ? JSON.parse(existingRaw)
        : [];

      const updated = [...existing, order];
      if (typeof window !== "undefined") {
        localStorage.setItem("orders", JSON.stringify(updated));
      }
    } catch (error) {
      // Failing to persist the order should not block checkout UI
      console.error("Failed to persist order for admin dashboard", error);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !address || !phone) return;

    persistOrder();
    setSubmitted(true);
    clearCart();
  };

  if (submitted) {
    return (
      <div style={{ maxWidth: 600, margin: "0 auto", padding: "1.5rem" }}>
        <h2 style={{ fontSize: "1.8rem", marginBottom: "1rem" }}>Order placed!</h2>
        <p>Thank you for your order. Your food will be delivered soon.</p>
      </div>
    );
  }

  return (
    <div style={{ maxWidth: 600, margin: "0 auto", padding: "1.5rem" }}>
      <h2 style={{ fontSize: "1.8rem", marginBottom: "1rem" }}>Checkout</h2>

      {items.length === 0 ? (
        <p>Your cart is empty. Please add some items before checkout.</p>
      ) : (
        <>
          <p style={{ marginBottom: "0.5rem" }}>
            Items in cart: {items.length} | Total: रु {total}
          </p>

          <form onSubmit={handleSubmit} style={{ display: "grid", gap: "0.75rem" }}>
            <div>
              <label style={{ display: "block", fontSize: "0.9rem", marginBottom: "0.25rem" }}>
                Name
              </label>
              <input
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
              <label style={{ display: "block", fontSize: "0.9rem", marginBottom: "0.25rem" }}>
                Address
              </label>
              <textarea
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                style={{
                  width: "100%",
                  padding: "0.4rem 0.6rem",
                  borderRadius: 6,
                  border: "1px solid #d1d5db",
                  minHeight: 80,
                }}
                required
              />
            </div>

            <div>
              <label style={{ display: "block", fontSize: "0.9rem", marginBottom: "0.25rem" }}>
                Phone number
              </label>
              <input
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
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
              className="button-primary"
              style={{
                marginTop: "0.5rem",
                padding: "0.75rem 1.5rem",
                borderRadius: 9999,
                border: "none",
                backgroundColor: "#16a34a",
                color: "white",
                fontWeight: 600,
                cursor: "pointer",
              }}
            >
              Place order
            </button>
          </form>
        </>
      )}
    </div>
  );
}