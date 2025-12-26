"use client";

import React, { useEffect, useState } from "react";

/* ================= TYPES ================= */

type Product = {
  id: number;
  name: string;
  description: string | null;
  price: number;
  category: string;
  is_veg: 0 | 1;
  image_url: string | null;
};

type AdminOrderItem = {
  id: number;
  name: string;
  quantity: number;
};

type AdminOrder = {
  id: number;
  customer_name: string | null;
  user_name?: string | null;
  user_email?: string | null;
  total: number;
  created_at: string;
  items: AdminOrderItem[];
};

type AdminUser = {
  id: number;
  name: string;
  email: string;
  role: "user" | "admin";
  created_at: string;
};

type EditProduct = {
  id: number;
  name: string;
  price: number;
  category: string;
  isVeg: boolean;
  description: string;
  imageUrl?: string | null;
};

type ImageUploadStatus = "idle" | "ready" | "uploading" | "success" | "error";

/* ================= HELPERS ================= */

const formatCurrency = (value: number) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "NPR",
    maximumFractionDigits: 0,
  }).format(value);

const formatDateTime = (iso: string) =>
  new Date(iso).toLocaleString();

/* ================= PAGE ================= */

export default function AdminPage() {
  const [authed, setAuthed] = useState(false);
  const [loading, setLoading] = useState(true);

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loginError, setLoginError] = useState<string | null>(null);

  const [products, setProducts] = useState<Product[]>([]);
  const [orders, setOrders] = useState<AdminOrder[]>([]);
  const [users, setUsers] = useState<AdminUser[]>([]);

  const [name, setName] = useState("");
  const [price, setPrice] = useState<number | "">("");
  const [category, setCategory] = useState("Mains");
  const [isVeg, setIsVeg] = useState<0 | 1>(1);
  const [description, setDescription] = useState("");
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);

  // Edit drawer state
  const [editingProduct, setEditingProduct] = useState<EditProduct | null>(null);
  const [editDrawerOpen, setEditDrawerOpen] = useState(false);

  /* ================= AUTH CHECK ================= */

  useEffect(() => {
    if (typeof window === "undefined") return;
    const raw = window.localStorage.getItem("currentUser");
    if (!raw) {
      setAuthed(false);
      setLoading(false);
      return;
    }
    try {
      const parsed = JSON.parse(raw);
      if (parsed.role === "admin" && parsed.email === "swikrit123@gmail.com") {
        setAuthed(true);
      } else {
        setAuthed(false);
      }
    } catch {
      setAuthed(false);
    }
    setLoading(false);
  }, []);

  /* ================= DATA ================= */

  useEffect(() => {
    if (!authed) return;
    fetchProducts();
    fetchOrders();
    fetchUsers();
  }, [authed]);

  const fetchProducts = async () => {
    const res = await fetch("/api/admin/products");
    if (res.ok) setProducts(await res.json());
  };

  const fetchOrders = async () => {
    const res = await fetch("/api/admin/orders");
    if (res.ok) setOrders(await res.json());
  };

  const fetchUsers = async () => {
    const res = await fetch("/api/users");
    if (res.ok) setUsers(await res.json());
  };

  /* ================= LOGIN ================= */

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError(null);

    if (email === "swikrit123@gmail.com" && password === "123456789") {
      const adminUser = {
        id: -1,
        name: "Admin",
        email,
        role: "admin" as const,
        created_at: new Date().toISOString(),
      };
      if (typeof window !== "undefined") {
        window.localStorage.setItem("currentUser", JSON.stringify(adminUser));
      }
      setAuthed(true);
    } else {
      setLoginError("Invalid admin credentials");
    }
  };

  /* ================= IMAGE UPLOAD ================= */

  const uploadImage = async (file: File): Promise<string> => {
    const formData = new FormData();
    formData.append("file", file);

    const res = await fetch("/api/upload", {
      method: "POST",
      body: formData,
    });

    if (!res.ok) {
      let message = "Upload failed";
      try {
        const errorData = await res.json();
        if (errorData?.error) message = errorData.error;
      } catch {
        // ignore JSON parse errors
      }
      throw new Error(message);
    }

    const data = await res.json();
    return data.url;
  };

  /* ================= SAVE PRODUCT ================= */

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!name || price === "") {
      setError("Name and price required");
      return;
    }

    let imageUrl: string | null = null;
    if (imageFile) {
      imageUrl = await uploadImage(imageFile);
    }

    const payload = {
      name,
      price: Number(price),
      category,
      is_veg: isVeg,
      description,
      image_url: imageUrl,
    };

    const url = editingId
      ? `/api/admin/products/${editingId}`
      : "/api/admin/products";

    const res = await fetch(url, {
      method: editingId ? "PUT" : "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });

    if (!res.ok) {
      setError("Save failed");
      return;
    }

    resetForm();
    fetchProducts();
  };

  const resetForm = () => {
    setName("");
    setPrice("");
    setCategory("Mains");
    setIsVeg(1);
    setDescription("");
    setImageFile(null);
    setEditingId(null);
  };

  /* ================= DELETE ================= */

  const deleteProduct = async (id: number) => {
    if (!confirm("Delete product?")) return;
    await fetch(`/api/admin/products/${id}`, { method: "DELETE" });
    fetchProducts();
  };

  /* ================= EDIT PRODUCT (DRAWER) ================= */

  const openEditDrawer = (product: Product) => {
    setEditingProduct({
      id: product.id,
      name: product.name,
      price: product.price,
      category: product.category,
      isVeg: product.is_veg === 1,
      description: product.description || "",
      imageUrl: product.image_url,
    });
    setEditDrawerOpen(true);
  };

  const closeEditDrawer = () => {
    setEditDrawerOpen(false);
    setEditingProduct(null);
  };

const handleEditSave = async (updated: {
  id: number;
  name: string;
  price: number;
  category: string;
  isVeg: boolean;
  description: string;
  imageFile?: File | null;
}) => {
  // Start from the current product image, if any
  let imageUrl: string | null = editingProduct?.imageUrl ?? null;

  // If a new file was chosen, upload it first using the same /api/upload endpoint
  if (updated.imageFile) {
    imageUrl = await uploadImage(updated.imageFile);
  }

  const payload = {
    name: updated.name,
    price: Number(updated.price),
    category: updated.category,
    is_veg: updated.isVeg ? 1 : 0,
    description: updated.description,
    image_url: imageUrl,
  };

  const res = await fetch(`/api/admin/products/${updated.id}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });

  if (!res.ok) {
    throw new Error("Failed to update product");
  }

  await fetchProducts();
  closeEditDrawer();
};


  /* ================= ANALYTICS ================= */

  const totalSales = orders.reduce((sum, o) => sum + (o.total || 0), 0);
  const totalOrders = orders.length;
  const avgOrderValue = totalOrders ? Math.round(totalSales / totalOrders) : 0;
  const totalUsers = users.length;

  const salesByDateMap = new Map<string, number>();
  for (const o of orders) {
    const key = o.created_at?.slice(0, 10) || "Unknown";
    salesByDateMap.set(key, (salesByDateMap.get(key) || 0) + (o.total || 0));
  }
  const salesByDate = Array.from(salesByDateMap.entries())
    .sort((a, b) => a[0].localeCompare(b[0]))
    .slice(-7);
  const maxSalesDay = salesByDate.reduce(
    (max, [, value]) => (value > max ? value : max),
    0
  );

  const productQtyMap = new Map<string, number>();
  for (const o of orders) {
    for (const item of o.items || []) {
      productQtyMap.set(item.name, (productQtyMap.get(item.name) || 0) + item.quantity);
    }
  }
  const topProducts = Array.from(productQtyMap.entries())
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5);

  /* ================= RENDER ================= */

  if (loading) return <p>Loading…</p>;

  if (!authed) {
    return (
      <form
        onSubmit={handleLogin}
        style={{
          maxWidth: 360,
          margin: "4rem auto",
          padding: "1.5rem",
          borderRadius: 16,
          backgroundColor: "#ffffff",
          boxShadow: "0 12px 30px rgba(15,23,42,0.08)",
          display: "grid",
          gap: "0.75rem",
        }}
      >
        <h2 style={{ fontSize: "1.5rem", marginBottom: "0.25rem" }}>Admin login</h2>
        <p style={{ fontSize: "0.9rem", color: "#6b7280", marginBottom: "0.5rem" }}>
          Use your admin credentials to access the dashboard.
        </p>
        {loginError && (
          <p style={{ color: "#b91c1c", fontSize: "0.85rem" }}>{loginError}</p>
        )}
        <div>
          <label
            style={{ display: "block", fontSize: "0.8rem", marginBottom: 4, color: "#4b5563" }}
          >
            Email
          </label>
          <input
            placeholder="admin email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            style={{
              width: "100%",
              padding: "0.45rem 0.6rem",
              borderRadius: 8,
              border: "1px solid #e5e7eb",
              fontSize: "0.9rem",
            }}
          />
        </div>
        <div>
          <label
            style={{ display: "block", fontSize: "0.8rem", marginBottom: 4, color: "#4b5563" }}
          >
            Password
          </label>
          <input
            type="password"
            placeholder="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            style={{
              width: "100%",
              padding: "0.45rem 0.6rem",
              borderRadius: 8,
              border: "1px solid #e5e7eb",
              fontSize: "0.9rem",
            }}
          />
        </div>
        <button
          style={{
            marginTop: "0.25rem",
            padding: "0.6rem 1rem",
            borderRadius: 9999,
            border: "none",
            backgroundColor: "#f97316",
            color: "white",
            fontWeight: 600,
            cursor: "pointer",
            fontSize: "0.9rem",
          }}
        >
          Login
        </button>
      </form>
    );
  }

  return (
    <div
      style={{
        maxWidth: 1200,
        margin: "2rem auto",
        padding: "0 1.5rem 2.5rem",
      }}
    >
      <h2 style={{ fontSize: "2rem", marginBottom: "0.3rem", color: "#111827" }}>
        Admin dashboard
      </h2>
      <p style={{ color: "#6b7280", marginBottom: "1.5rem", fontSize: "0.95rem" }}>
        Clean overview of your online food ordering performance.
      </p>

      {/* Statistic cards */}
      <section
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(4, minmax(0, 1fr))",
          gap: "1.1rem",
          marginBottom: "1.8rem",
        }}
      >
        {/* Total sales */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: "0.75rem",
            padding: "0.9rem 1rem",
            borderRadius: 16,
            backgroundColor: "#ffffff",
            boxShadow: "0 10px 25px rgba(15,23,42,0.08)",
          }}
        >
          <div
            style={{
              width: 36,
              height: 36,
              borderRadius: 9999,
              background: "rgba(249,115,22,0.12)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              color: "#f97316",
            }}
          >
            रु
          </div>
          <div>
            <div style={{ fontSize: "0.8rem", color: "#6b7280" }}>Total sales</div>
            <div style={{ fontSize: "1.3rem", fontWeight: 700 }}>
              {formatCurrency(totalSales)}
            </div>
          </div>
        </div>

        {/* Total orders */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: "0.75rem",
            padding: "0.9rem 1rem",
            borderRadius: 16,
            backgroundColor: "#ffffff",
            boxShadow: "0 10px 25px rgba(15,23,42,0.08)",
          }}
        >
          <div
            style={{
              width: 36,
              height: 36,
              borderRadius: 9999,
              background: "rgba(59,130,246,0.12)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              color: "#3b82f6",
            }}
          >
            📦
          </div>
          <div>
            <div style={{ fontSize: "0.8rem", color: "#6b7280" }}>Total orders</div>
            <div style={{ fontSize: "1.3rem", fontWeight: 700 }}>{totalOrders}</div>
          </div>
        </div>

        {/* Avg order value */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: "0.75rem",
            padding: "0.9rem 1rem",
            borderRadius: 16,
            backgroundColor: "#ffffff",
            boxShadow: "0 10px 25px rgba(15,23,42,0.08)",
          }}
        >
          <div
            style={{
              width: 36,
              height: 36,
              borderRadius: 9999,
              background: "rgba(249,115,22,0.12)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              color: "#f97316",
            }}
          >
            📈
          </div>
          <div>
            <div style={{ fontSize: "0.8rem", color: "#6b7280" }}>Avg. order value</div>
            <div style={{ fontSize: "1.3rem", fontWeight: 700 }}>
              {totalOrders ? formatCurrency(avgOrderValue) : "–"}
            </div>
          </div>
        </div>

        {/* Total users */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: "0.75rem",
            padding: "0.9rem 1rem",
            borderRadius: 16,
            backgroundColor: "#ffffff",
            boxShadow: "0 10px 25px rgba(15,23,42,0.08)",
          }}
        >
          <div
            style={{
              width: 36,
              height: 36,
              borderRadius: 9999,
              background: "rgba(99,102,241,0.12)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              color: "#6366f1",
            }}
          >
            👥
          </div>
          <div>
            <div style={{ fontSize: "0.8rem", color: "#6b7280" }}>Total users</div>
            <div style={{ fontSize: "1.3rem", fontWeight: 700 }}>{totalUsers}</div>
          </div>
        </div>
      </section>

      {/* Charts row */}
      <section
        style={{
          display: "grid",
          gridTemplateColumns: "2fr 1.2fr",
          gap: "1.25rem",
          marginBottom: "2.25rem",
        }}
      >
        {/* Sales over time */}
        <div
          style={{
            borderRadius: 16,
            border: "1px solid #e5e7eb",
            padding: "1rem 1.2rem",
            backgroundColor: "#ffffff",
          }}
        >
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              marginBottom: "0.7rem",
            }}
          >
            <h3 style={{ fontSize: "1rem", fontWeight: 600 }}>Sales (last 7 days)</h3>
            <span style={{ fontSize: "0.8rem", color: "#6b7280" }}>
              Daily totals
            </span>
          </div>
          {salesByDate.length === 0 ? (
            <p style={{ color: "#6b7280", fontSize: "0.85rem" }}>No orders yet.</p>
          ) : (
            <div style={{ display: "grid", gap: "0.45rem" }}>
              {salesByDate.map(([date, value]) => {
                const widthPercent =
                  maxSalesDay > 0 ? Math.max(8, (value / maxSalesDay) * 100) : 0;
                return (
                  <div key={date} style={{ fontSize: "0.8rem" }}>
                    <div
                      style={{
                        display: "flex",
                        justifyContent: "space-between",
                        marginBottom: 2,
                      }}
                    >
                      <span style={{ color: "#4b5563" }}>{date}</span>
                      <span style={{ color: "#6b7280" }}>{formatCurrency(value)}</span>
                    </div>
                    <div
                      style={{
                        height: 8,
                        borderRadius: 9999,
                        background: "#e5e7eb",
                        overflow: "hidden",
                      }}
                    >
                      <div
                        style={{
                          width: `${widthPercent}%`,
                          height: "100%",
                          borderRadius: 9999,
                          background:
                            "linear-gradient(90deg, #fb923c, #0ea5e9)",
                        }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Top selling items */}
        <div
          style={{
            borderRadius: 16,
            border: "1px solid #e5e7eb",
            padding: "1rem 1.2rem",
            backgroundColor: "#ffffff",
          }}
        >
          <h3 style={{ fontSize: "1rem", fontWeight: 600, marginBottom: "0.7rem" }}>
            Top selling items
          </h3>
          {topProducts.length === 0 ? (
            <p style={{ color: "#6b7280", fontSize: "0.85rem" }}>
              No items in orders yet.
            </p>
          ) : (
            <div style={{ display: "grid", gap: "0.45rem" }}>
              {topProducts.map(([pName, qty]) => {
                const maxQty = topProducts[0][1] || 1;
                const widthPercent = Math.max(10, (qty / maxQty) * 100);
                return (
                  <div key={pName} style={{ fontSize: "0.85rem" }}>
                    <div
                      style={{
                        display: "flex",
                        justifyContent: "space-between",
                        marginBottom: 2,
                      }}
                    >
                      <span style={{ color: "#4b5563" }}>{pName}</span>
                      <span style={{ color: "#6b7280" }}>× {qty}</span>
                    </div>
                    <div
                      style={{
                        height: 8,
                        borderRadius: 9999,
                        background: "#e5e7eb",
                        overflow: "hidden",
                      }}
                    >
                      <div
                        style={{
                          width: `${widthPercent}%`,
                          height: "100%",
                          borderRadius: 9999,
                          background:
                            "linear-gradient(90deg, #fed7aa, #f97316)",
                        }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </section>

      {/* Bottom row: product management + recent orders */}
      <section
        style={{
          display: "grid",
          gridTemplateColumns: "3fr 2fr",
          gap: "1.5rem",
        }}
      >
        {/* Product management */}
        <div
          style={{
            borderRadius: 16,
            border: "1px solid #e5e7eb",
            backgroundColor: "#ffffff",
            padding: "1rem 1.25rem 1.25rem",
          }}
        >
          <h3 style={{ fontSize: "1.1rem", fontWeight: 600, marginBottom: "0.75rem" }}>
            Product management
          </h3>
          <div
            style={{
              marginBottom: "0.75rem",
              borderRadius: 12,
              border: "1px solid #e5e7eb",
              backgroundColor: "#f9fafb",
              padding: "0.5rem 0.6rem",
              maxHeight: 220,
              overflowY: "auto",
            }}
          >
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                marginBottom: "0.25rem",
                fontSize: "0.8rem",
                color: "#6b7280",
              }}
            >
              <span>Existing products</span>
              <span>{products.length} items</span>
            </div>
            {products.length === 0 ? (
              <p style={{ fontSize: "0.8rem", color: "#9ca3af" }}>
                No products yet. Add your first item below.
              </p>
            ) : (
              <div
                style={{
                  display: "flex",
                  flexDirection: "column",
                  gap: "0.25rem",
                }}
              >
                {products.map((p) => (
                  <div
                    key={p.id}
                    style={{
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "space-between",
                      padding: "0.25rem 0.3rem",
                      borderRadius: 8,
                      backgroundColor: "#fefce8",
                    }}
                  >
                    <div style={{ display: "flex", flexDirection: "column" }}>
                      <span
                        style={{
                          fontSize: "0.85rem",
                          color: "#111827",
                        }}
                      >
                        {p.name}
                      </span>
                      <span
                        style={{
                          fontSize: "0.75rem",
                          color: "#6b7280",
                        }}
                      >
                        {formatCurrency(p.price)}  b7 {p.category}
                      </span>
                    </div>
                    <div style={{ display: "flex", gap: "0.3rem" }}>
                      <button
                        type="button"
                        onClick={() => openEditDrawer(p)}
                        style={{
                          borderRadius: 9999,
                          border: "1px solid #e5e7eb",
                          backgroundColor: "#ffffff",
                          padding: "0.15rem 0.6rem",
                          fontSize: "0.75rem",
                          cursor: "pointer",
                          color: "#4b5563",
                        }}
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => deleteProduct(p.id)}
                        style={{
                          borderRadius: 9999,
                          border: "1px solid #fecaca",
                          backgroundColor: "#fef2f2",
                          padding: "0.15rem 0.6rem",
                          fontSize: "0.75rem",
                          cursor: "pointer",
                          color: "#b91c1c",
                        }}
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
          <form
            onSubmit={handleSave}
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(2, minmax(0, 1fr))",
              gap: "0.75rem 1rem",
            }}
          >
            {error && (
              <div style={{ gridColumn: "span 2", color: "#b91c1c", fontSize: "0.85rem" }}>
                {error}
              </div>
            )}
            <div>
              <label
                style={{ display: "block", fontSize: "0.8rem", marginBottom: 4, color: "#4b5563" }}
              >
                Name
              </label>
              <input
                placeholder="Margherita Pizza"
                value={name}
                onChange={(e) => setName(e.target.value)}
                style={{
                  width: "100%",
                  padding: "0.4rem 0.6rem",
                  borderRadius: 8,
                  border: "1px solid #e5e7eb",
                  fontSize: "0.9rem",
                }}
              />
            </div>
            <div>
              <label
                style={{ display: "block", fontSize: "0.8rem", marginBottom: 4, color: "#4b5563" }}
              >
                Price
              </label>
              <input
                type="number"
                placeholder="299"
                value={price}
                onChange={(e) =>
                  setPrice(e.target.value === "" ? "" : Number(e.target.value))
                }
                style={{
                  width: "100%",
                  padding: "0.4rem 0.6rem",
                  borderRadius: 8,
                  border: "1px solid #e5e7eb",
                  fontSize: "0.9rem",
                }}
              />
            </div>
            <div>
              <label
                style={{ display: "block", fontSize: "0.8rem", marginBottom: 4, color: "#4b5563" }}
              >
                Category
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                style={{
                  width: "100%",
                  padding: "0.4rem 0.6rem",
                  borderRadius: 8,
                  border: "1px solid #e5e7eb",
                  backgroundColor: "#ffffff",
                  fontSize: "0.9rem",
                }}
              >
                <option value="Mains">Mains</option>
                <option value="Starters">Starters</option>
                <option value="Desserts">Desserts</option>
                <option value="Drinks">Drinks</option>
              </select>
            </div>
            <div>
              <label
                style={{ display: "block", fontSize: "0.8rem", marginBottom: 4, color: "#4b5563" }}
              >
                Type
              </label>
              <div
                style={{
                  display: "flex",
                  gap: 6,
                  padding: 2,
                  borderRadius: 9999,
                  backgroundColor: "#f9fafb",
                  border: "1px solid #e5e7eb",
                }}
              >
                <button
                  type="button"
                  onClick={() => setIsVeg(1)}
                  style={{
                    flex: 1,
                    padding: "0.25rem 0.4rem",
                    borderRadius: 9999,
                    border: "none",
                    backgroundColor:
                      isVeg === 1 ? "#fed7aa" : "transparent",
                    color: isVeg === 1 ? "#9a3412" : "#4b5563",
                    fontSize: "0.8rem",
                    cursor: "pointer",
                  }}
                >
                  Veg
                </button>
                <button
                  type="button"
                  onClick={() => setIsVeg(0)}
                  style={{
                    flex: 1,
                    padding: "0.25rem 0.4rem",
                    borderRadius: 9999,
                    border: "none",
                    backgroundColor:
                      isVeg === 0 ? "#fee2e2" : "transparent",
                    color: isVeg === 0 ? "#991b1b" : "#4b5563",
                    fontSize: "0.8rem",
                    cursor: "pointer",
                  }}
                >
                  Non-veg
                </button>
              </div>
            </div>
            <div style={{ gridColumn: "span 2" }}>
              <label
                style={{ display: "block", fontSize: "0.8rem", marginBottom: 4, color: "#4b5563" }}
              >
                Description
              </label>
              <textarea
                placeholder="Short description of the dish"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                style={{
                  width: "100%",
                  padding: "0.45rem 0.6rem",
                  borderRadius: 8,
                  border: "1px solid #e5e7eb",
                  fontSize: "0.9rem",
                  minHeight: 70,
                }}
              />
            </div>
            <div style={{ gridColumn: "span 2" }}>
              <label
                style={{ display: "block", fontSize: "0.8rem", marginBottom: 4, color: "#4b5563" }}
              >
                Image
              </label>
              <label
                style={{
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  justifyContent: "center",
                  gap: 4,
                  borderRadius: 12,
                  border: "2px dashed #fed7aa",
                  backgroundColor: "#fff7ed",
                  padding: "0.6rem 0.8rem",
                  cursor: "pointer",
                  fontSize: "0.85rem",
                  color: "#92400e",
                }}
              >
                <span>Click to upload food image</span>
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) =>
                    setImageFile(e.target.files?.[0] || null)
                  }
                  style={{ display: "none" }}
                />
              </label>
            </div>
            <div style={{ gridColumn: "span 2", textAlign: "right", marginTop: 4 }}>
              <button
                type="submit"
                style={{
                  padding: "0.55rem 1.4rem",
                  borderRadius: 9999,
                  border: "none",
                  backgroundColor: "#f97316",
                  color: "white",
                  fontWeight: 600,
                  fontSize: "0.9rem",
                  cursor: "pointer",
                }}
              >
                {editingId ? "Update item" : "Add item"}
              </button>
            </div>
          </form>
        </div>

        {/* Recent orders */}
        <div
          style={{
            borderRadius: 16,
            border: "1px solid #e5e7eb",
            backgroundColor: "#ffffff",
            padding: "1rem 1.25rem 1.25rem",
          }}
        >
          <h3 style={{ fontSize: "1.1rem", fontWeight: 600, marginBottom: "0.75rem" }}>
            Recent orders
          </h3>
          {orders.length === 0 ? (
            <p style={{ color: "#6b7280", fontSize: "0.9rem" }}>No orders yet.</p>
          ) : (
            <div style={{ overflowX: "auto" }}>
              <table
                style={{
                  width: "100%",
                  borderCollapse: "collapse",
                  fontSize: "0.85rem",
                }}
              >
                <thead>
                  <tr style={{ backgroundColor: "#f9fafb" }}>
                    <th style={{ textAlign: "left", padding: "0.4rem 0.5rem" }}>
                      ID
                    </th>
                    <th style={{ textAlign: "left", padding: "0.4rem 0.5rem" }}>
                      Customer
                    </th>
                    <th style={{ textAlign: "left", padding: "0.4rem 0.5rem" }}>
                      Items
                    </th>
                    <th style={{ textAlign: "right", padding: "0.4rem 0.5rem" }}>
                      Total
                    </th>
                    <th style={{ textAlign: "left", padding: "0.4rem 0.5rem" }}>
                      Status
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {orders.slice(0, 10).map((o, idx) => (
                    <tr
                      key={o.id}
                      style={{
                        backgroundColor:
                          idx % 2 === 0 ? "#ffffff" : "#fefcfb",
                      }}
                    >
                      <td
                        style={{
                          padding: "0.4rem 0.5rem",
                          borderTop: "1px solid #e5e7eb",
                        }}
                      >
                        #{o.id}
                      </td>
                      <td
                        style={{
                          padding: "0.4rem 0.5rem",
                          borderTop: "1px solid #e5e7eb",
                        }}
                      >
                        <div>{o.user_name || o.customer_name || "Guest"}</div>
                        {o.user_email && (
                          <div style={{ color: "#6b7280", fontSize: "0.75rem" }}>
                            {o.user_email}
                          </div>
                        )}
                      </td>
                      <td
                        style={{
                          padding: "0.4rem 0.5rem",
                          borderTop: "1px solid #e5e7eb",
                          maxWidth: 220,
                        }}
                      >
                        {o.items
                          .map((i) => `${i.name} × ${i.quantity}`)
                          .join(", ")}
                      </td>
                      <td
                        style={{
                          padding: "0.4rem 0.5rem",
                          borderTop: "1px solid #e5e7eb",
                          textAlign: "right",
                        }}
                      >
                        {formatCurrency(o.total)}
                      </td>
                      <td
                        style={{
                          padding: "0.4rem 0.5rem",
                          borderTop: "1px solid #e5e7eb",
                        }}
                      >
                        <span
                          style={{
                            display: "inline-block",
                            padding: "0.1rem 0.55rem",
                            borderRadius: 9999,
                            border: "1px solid #bbf7d0",
                            backgroundColor: "#dcfce7",
                            color: "#166534",
                            fontSize: "0.75rem",
                          }}
                        >
                          Completed
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </section>

      <ProductEditDrawer
        open={editDrawerOpen}
        product={editingProduct}
        onClose={closeEditDrawer}
        onSave={handleEditSave}
      />
    </div>
  );
}

function ProductEditDrawer({
  open,
  product,
  onClose,
  onSave,
}: {
  open: boolean;
  product: EditProduct | null;
  onClose: () => void;
  onSave: (updated: {
    id: number;
    name: string;
    price: number;
    category: string;
    isVeg: boolean;
    description: string;
    imageFile?: File | null;
  }) => Promise<void>;
}) {
  const [name, setName] = useState("");
  const [price, setPrice] = useState<string>("");
  const [category, setCategory] = useState("");
  const [isVeg, setIsVeg] = useState(true);
  const [description, setDescription] = useState("");

  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [imageFile, setImageFile] = useState<File | null>(null);

  const [uploadStatus, setUploadStatus] = useState<ImageUploadStatus>("idle");
  const [uploadProgress, setUploadProgress] = useState<number>(0);

  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Pre-fill when product changes
  useEffect(() => {
    if (!product || !open) return;
    console.log("product.imageUrl", product.imageUrl);
    setName(product.name ?? "");
    setPrice(product.price != null ? String(product.price) : "");
    setCategory(product.category ?? "");
    setIsVeg(!!product.isVeg);
    setDescription(product.description ?? "");
    setImagePreview(product.imageUrl || null);
    setImageFile(null);
    setUploadStatus("idle");
    setUploadProgress(0);
    setError(null);
  }, [product, open]);

  const handleImageFile = (file: File | null) => {
    if (!file) return;
    setImageFile(file);
    setImagePreview(URL.createObjectURL(file));
    setUploadStatus("ready");
    setUploadProgress(0);
  };

  const handleFileInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0] ?? null;
    handleImageFile(file);
  };

  const handleDrop = (e: React.DragEvent<HTMLLabelElement>) => {
    e.preventDefault();
    e.stopPropagation();
    const file = e.dataTransfer.files?.[0];
    if (file) {
      handleImageFile(file);
    }
  };

  const handleDragOver = (e: React.DragEvent<HTMLLabelElement>) => {
    e.preventDefault();
    e.stopPropagation();
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!product) return;

    setSaving(true);
    setError(null);

    let progress = 0;
    let interval: number | undefined;

    if (imageFile) {
      setUploadStatus("uploading");
      setUploadProgress(5);
      interval = window.setInterval(() => {
        progress = Math.min(progress + 10, 85);
        setUploadProgress(progress);
      }, 120);
    }

    try {
      await onSave({
        id: product.id,
        name: name.trim(),
        price: Number(price) || 0,
        category: category.trim(),
        isVeg,
        description: description.trim(),
        imageFile: imageFile ?? undefined,
      });

      if (imageFile) {
        if (interval) window.clearInterval(interval);
        setUploadProgress(100);
        setUploadStatus("success");
      }

      setSaving(false);
      onClose();
    } catch (err: any) {
      if (interval) window.clearInterval(interval);
      setSaving(false);
      setUploadStatus("error");
      setError(err?.message || "Failed to save product. Please try again.");
    }
  };

  const handleCancel = () => {
    if (saving) return;
    onClose();
  };

  if (!open || !product) return null;

  const fileInputId = `edit-product-image-${product.id}`;

  return (
    <div
      aria-hidden={!open}
      style={{
        position: "fixed",
        inset: 0,
        zIndex: 50,
        display: "flex",
        justifyContent: "flex-end",
        backgroundColor: "rgba(15,23,42,0.32)",
      }}
      onClick={handleCancel}
    >
      {/* Side drawer */}
      <div
        onClick={(e) => e.stopPropagation()}
        style={{
          width: 380,
          maxWidth: "100%",
          height: "100%",
          backgroundColor: "#ffffff",
          boxShadow: "-18px 0 45px rgba(15,23,42,0.3)",
          padding: "1.25rem 1.5rem",
          display: "flex",
          flexDirection: "column",
          borderTopLeftRadius: 20,
          borderBottomLeftRadius: 20,
        }}
      >
        {/* Header */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            marginBottom: "0.9rem",
          }}
        >
          <div>
            <h2
              style={{
                fontSize: "1.1rem",
                fontWeight: 600,
                color: "#111827",
                marginBottom: "0.1rem",
              }}
            >
              Edit product
            </h2>
            <p
              style={{
                fontSize: "0.85rem",
                color: "#6b7280",
              }}
            >
              Update details for {" "}
              <span style={{ fontWeight: 500, color: "#111827" }}>
                {product.name}
              </span>
              .
            </p>
          </div>
          <button
            type="button"
            onClick={handleCancel}
            disabled={saving}
            style={{
              border: "none",
              background: "transparent",
              fontSize: "1.1rem",
              cursor: saving ? "default" : "pointer",
              color: "#9ca3af",
            }}
            aria-label="Close"
          >
            ×
          </button>
        </div>

        {/* Content */}
        <form
          onSubmit={handleSubmit}
          style={{
            flex: 1,
            display: "flex",
            flexDirection: "column",
            gap: "0.75rem",
            overflowY: "auto",
            paddingRight: "0.25rem",
          }}
        >
          {/* Image section */}
          <div
            style={{
              borderRadius: 14,
              border: "1px solid #e5e7eb",
              padding: "0.75rem",
              background:
                "linear-gradient(135deg,rgba(251,146,60,0.04),rgba(56,189,248,0.02))",
            }}
          >
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                marginBottom: "0.5rem",
              }}
            >
              <div>
                <p
                  style={{
                    fontSize: "0.8rem",
                    fontWeight: 500,
                    color: "#374151",
                  }}
                >
                  Product image
                </p>
                <p
                  style={{
                    fontSize: "0.75rem",
                    color: "#6b7280",
                  }}
                >
                  Drag & drop or click to replace. JPG/PNG, up to ~2MB.
                </p>
              </div>
              <label
                htmlFor={fileInputId}
                style={{
                  fontSize: "0.8rem",
                  padding: "0.25rem 0.6rem",
                  borderRadius: 999,
                  border: "1px solid rgba(249,115,22,0.4)",
                  backgroundColor: "rgba(249,115,22,0.05)",
                  color: "#f97316",
                  cursor: "pointer",
                  whiteSpace: "nowrap",
                }}
              >
                Replace image
              </label>
            </div>

            <div
              style={{
                display: "grid",
                gridTemplateColumns: "110px 1fr",
                gap: "0.6rem",
                alignItems: "center",
              }}
            >
              {/* Current / new preview */}
              <div
                style={{
                  width: "100%",
                  aspectRatio: "1 / 1",
                  borderRadius: 12,
                  overflow: "hidden",
                  backgroundColor: "#f3f4f6",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  boxShadow: "0 8px 20px rgba(15,23,42,0.12)",
                }}
              >
                {imagePreview ? (
                  <img
                    src={imagePreview}
                    alt={name || "Product image"}
                    style={{
                      width: "100%",
                      height: "100%",
                      objectFit: "cover",
                      transition: "transform 200ms ease-out",
                    }}
                  />
                ) : (
                  <span
                    style={{
                      fontSize: "0.75rem",
                      color: "#9ca3af",
                    }}
                  >
                    No image
                  </span>
                )}
              </div>

              {/* Drop / upload area */}
              <label
                htmlFor={fileInputId}
                onDrop={handleDrop}
                onDragOver={handleDragOver}
                style={{
                  borderRadius: 12,
                  border: "1px dashed rgba(148,163,184,0.8)",
                  padding: "0.5rem 0.6rem",
                  backgroundColor: "rgba(249,250,251,0.9)",
                  cursor: "pointer",
                  display: "flex",
                  flexDirection: "column",
                  gap: "0.25rem",
                }}
              >
                <span
                  style={{
                    fontSize: "0.8rem",
                    fontWeight: 500,
                    color: "#111827",
                  }}
                >
                  Drag & drop image here
                </span>
                <span
                  style={{
                    fontSize: "0.75rem",
                    color: "#6b7280",
                  }}
                >
                  or <span style={{ color: "#f97316" }}>browse files</span> from
                  your device.
                </span>

                {/* Upload status / progress */}
                {uploadStatus !== "idle" && (
                  <div style={{ marginTop: "0.25rem" }}>
                    {uploadStatus === "ready" && (
                      <p
                        style={{
                          fontSize: "0.75rem",
                          color: "#6b7280",
                        }}
                      >
                        New image selected. It will be uploaded on save.
                      </p>
                    )}
                    {uploadStatus === "uploading" && (
                      <div>
                        <div
                          style={{
                            height: 5,
                            borderRadius: 999,
                            backgroundColor: "#e5e7eb",
                            overflow: "hidden",
                          }}
                        >
                          <div
                            style={{
                              height: "100%",
                              width: `${uploadProgress}%`,
                              borderRadius: 999,
                              background:
                                "linear-gradient(to right,#fb923c,#22c55e)",
                              transition: "width 120ms ease-out",
                            }}
                          />
                        </div>
                        <p
                          style={{
                            fontSize: "0.7rem",
                            color: "#6b7280",
                            marginTop: "0.2rem",
                          }}
                        >
                          Uploading image… {uploadProgress}%
                        </p>
                      </div>
                    )}
                    {uploadStatus === "success" && (
                      <p
                        style={{
                          fontSize: "0.75rem",
                          color: "#16a34a",
                        }}
                      >
                        Image updated successfully.
                      </p>
                    )}
                    {uploadStatus === "error" && (
                      <p
                        style={{
                          fontSize: "0.75rem",
                          color: "#b91c1c",
                        }}
                      >
                        Image upload failed. Please try again.
                      </p>
                    )}
                  </div>
                )}
              </label>
            </div>

            <input
              id={fileInputId}
              type="file"
              accept="image/*"
              style={{ display: "none" }}
              onChange={handleFileInputChange}
            />
          </div>

          {/* Text fields */}
          <div>
            <label
              style={{
                display: "block",
                fontSize: "0.8rem",
                color: "#4b5563",
                marginBottom: "0.25rem",
              }}
            >
              Product name
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Enter product name"
              style={{
                width: "100%",
                borderRadius: 10,
                border: "1px solid #e5e7eb",
                padding: "0.45rem 0.65rem",
                fontSize: "0.85rem",
                outline: "none",
                backgroundColor: "#f9fafb",
              }}
            />
          </div>

          <div
            style={{
              display: "grid",
              gridTemplateColumns: "1fr 1fr",
              gap: "0.65rem",
            }}
          >
            <div>
              <label
                style={{
                  display: "block",
                  fontSize: "0.8rem",
                  color: "#4b5563",
                  marginBottom: "0.25rem",
                }}
              >
                Price (₹)
              </label>
              <input
                type="number"
                min={0}
                step={1}
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                placeholder="e.g. 249"
                style={{
                  width: "100%",
                  borderRadius: 10,
                  border: "1px solid #e5e7eb",
                  padding: "0.45rem 0.65rem",
                  fontSize: "0.85rem",
                  outline: "none",
                  backgroundColor: "#f9fafb",
                }}
              />
            </div>

            <div>
              <label
                style={{
                  display: "block",
                  fontSize: "0.8rem",
                  color: "#4b5563",
                  marginBottom: "0.25rem",
                }}
              >
                Category
              </label>
              <input
                type="text"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                placeholder="e.g. Pizza, Burger"
                style={{
                  width: "100%",
                  borderRadius: 10,
                  border: "1px solid #e5e7eb",
                  padding: "0.45rem 0.65rem",
                  fontSize: "0.85rem",
                  outline: "none",
                  backgroundColor: "#f9fafb",
                }}
              />
            </div>
          </div>

          {/* Veg / Non-veg toggle */}
          <div>
            <label
              style={{
                display: "block",
                fontSize: "0.8rem",
                color: "#4b5563",
                marginBottom: "0.3rem",
              }}
            >
              Type
            </label>
            <div
              style={{
                display: "inline-flex",
                padding: "0.16rem",
                borderRadius: 999,
                backgroundColor: "#f3f4f6",
                border: "1px solid #e5e7eb",
              }}
            >
              <button
                type="button"
                onClick={() => setIsVeg(true)}
                style={{
                  border: "none",
                  borderRadius: 999,
                  padding: "0.2rem 0.75rem",
                  fontSize: "0.8rem",
                  cursor: "pointer",
                  backgroundColor: isVeg ? "#dcfce7" : "transparent",
                  color: isVeg ? "#166534" : "#4b5563",
                  display: "flex",
                  alignItems: "center",
                  gap: "0.25rem",
                }}
              >
                <span
                  style={{
                    width: 8,
                    height: 8,
                    borderRadius: 999,
                    backgroundColor: "#16a34a",
                  }}
                />
                Veg
              </button>
              <button
                type="button"
                onClick={() => setIsVeg(false)}
                style={{
                  border: "none",
                  borderRadius: 999,
                  padding: "0.2rem 0.75rem",
                  fontSize: "0.8rem",
                  cursor: "pointer",
                  backgroundColor: !isVeg ? "#fee2e2" : "transparent",
                  color: !isVeg ? "#b91c1c" : "#4b5563",
                  display: "flex",
                  alignItems: "center",
                  gap: "0.25rem",
                }}
              >
                <span
                  style={{
                    width: 8,
                    height: 8,
                    borderRadius: 999,
                    backgroundColor: "#dc2626",
                  }}
                />
                Non-veg
              </button>
            </div>
          </div>

          <div>
            <label
              style={{
                display: "block",
                fontSize: "0.8rem",
                color: "#4b5563",
                marginBottom: "0.25rem",
              }}
            >
              Description
            </label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Short tasty description for this item..."
              rows={3}
              style={{
                width: "100%",
                borderRadius: 10,
                border: "1px solid #e5e7eb",
                padding: "0.45rem 0.65rem",
                fontSize: "0.85rem",
                outline: "none",
                backgroundColor: "#f9fafb",
                resize: "vertical",
              }}
            />
          </div>

          {error && (
            <div
              style={{
                fontSize: "0.8rem",
                color: "#b91c1c",
                backgroundColor: "#fef2f2",
                borderRadius: 10,
                padding: "0.35rem 0.55rem",
              }}
            >
              {error}
            </div>
          )}

          {/* Footer buttons */}
          <div
            style={{
              display: "flex",
              gap: "0.5rem",
              justifyContent: "flex-end",
              marginTop: "0.25rem",
              paddingTop: "0.35rem",
              borderTop: "1px solid #e5e7eb",
            }}
          >
            <button
              type="button"
              onClick={handleCancel}
              disabled={saving}
              style={{
                padding: "0.35rem 0.9rem",
                borderRadius: 999,
                border: "1px solid #e5e7eb",
                backgroundColor: "#ffffff",
                color: "#4b5563",
                fontSize: "0.8rem",
                cursor: saving ? "default" : "pointer",
              }}
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              style={{
                padding: "0.35rem 1rem",
                borderRadius: 999,
                border: "none",
                background:
                  "linear-gradient(to right,#fb923c,#f97316,#facc15)",
                color: "#111827",
                fontSize: "0.8rem",
                fontWeight: 600,
                cursor: saving ? "default" : "pointer",
                boxShadow: "0 10px 24px rgba(249,115,22,0.35)",
                display: "inline-flex",
                alignItems: "center",
                gap: "0.35rem",
              }}
            >
              {saving ? "Saving changes…" : "Save changes"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
