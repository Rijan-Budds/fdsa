"use client";
import React, { useEffect, useState } from "react";

const ADMIN_EMAIL = "admin@foodapp.com";
const ADMIN_PASSWORD = "admin123";

type Product = {
  id: number;
  name: string;
  description: string | null;
  price: number;
  category: string;
  is_veg: 0 | 1;
  image_url: string | null;
};

type AdminUser = {
  id: number;
  name: string;
  email: string;
  role: "user" | "admin";
  created_at: string;
};

type AdminOrderItem = {
  id: number;
  order_id: number;
  product_id: number | null;
  name: string;
  price: number;
  quantity: number;
};

type AdminOrder = {
  id: number;
  user_id: number | null;
  customer_name: string | null;
  customer_phone: string | null;
  customer_address: string | null;
  total: number;
  created_at: string;
  items: AdminOrderItem[];
};

const formatCurrency = (value: number) => {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(value);
};

const formatDateTime = (iso: string) => {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "Unknown";
  return date.toLocaleString();
};

export default function AdminDashboardPage() {
  const [authed, setAuthed] = useState(false);
  const [loginEmail, setLoginEmail] = useState("");
  const [loginPassword, setLoginPassword] = useState("");
  const [loginError, setLoginError] = useState<string | null>(null);

  const [activeTab, setActiveTab] = useState<"products" | "users" | "orders">(
    "products"
  );

  const [products, setProducts] = useState<Product[]>([]);
  const [users, setUsers] = useState<AdminUser[]>([]);
  const [orders, setOrders] = useState<AdminOrder[]>([]);

  const [loadingProducts, setLoadingProducts] = useState(false);
  const [loadingUsers, setLoadingUsers] = useState(false);
  const [loadingOrders, setLoadingOrders] = useState(false);

  const [productName, setProductName] = useState("");
  const [productPrice, setProductPrice] = useState<number | "">("");
  const [productCategory, setProductCategory] = useState("Mains");
  const [productIsVeg, setProductIsVeg] = useState<0 | 1>(1);
  const [productImageUrl, setProductImageUrl] = useState("");
  const [productDescription, setProductDescription] = useState("");
  const [editingProductId, setEditingProductId] = useState<number | null>(null);
  const [productError, setProductError] = useState<string | null>(null);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const isAdmin = window.localStorage.getItem("isAdmin") === "true";
    if (isAdmin) {
      setAuthed(true);
    }
  }, []);

  useEffect(() => {
    if (!authed) return;
    fetchProducts();
    fetchUsers();
    fetchOrders();
  }, [authed]);

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (loginEmail === ADMIN_EMAIL && loginPassword === ADMIN_PASSWORD) {
      setAuthed(true);
      setLoginError(null);
      if (typeof window !== "undefined") {
        window.localStorage.setItem("isAdmin", "true");
      }
    } else {
      setLoginError("Invalid admin email or password");
    }
  };

  const fetchProducts = async () => {
    try {
      setLoadingProducts(true);
      const res = await fetch("/api/admin/products");
      if (!res.ok) return;
      const data = await res.json();
      setProducts(Array.isArray(data) ? data : []);
    } finally {
      setLoadingProducts(false);
    }
  };

  const fetchUsers = async () => {
    try {
      setLoadingUsers(true);
      const res = await fetch("/api/users");
      if (!res.ok) return;
      const data = await res.json();
      setUsers(Array.isArray(data) ? data : []);
    } finally {
      setLoadingUsers(false);
    }
  };

  const fetchOrders = async () => {
    try {
      setLoadingOrders(true);
      const res = await fetch("/api/admin/orders");
      if (!res.ok) return;
      const data = await res.json();
      setOrders(Array.isArray(data) ? data : []);
    } finally {
      setLoadingOrders(false);
    }
  };

  const resetProductForm = () => {
    setProductName("");
    setProductPrice("");
    setProductCategory("Mains");
    setProductIsVeg(1);
    setProductImageUrl("");
    setProductDescription("");
    setEditingProductId(null);
    setProductError(null);
  };

  const handleSaveProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!productName || productPrice === "") {
      setProductError("Name and price are required");
      return;
    }

    const payload = {
      name: productName,
      description: productDescription,
      price: Number(productPrice),
      category: productCategory,
      is_veg: productIsVeg,
      image_url: productImageUrl || null,
    };

    try {
      setProductError(null);
      if (editingProductId == null) {
        const res = await fetch("/api/admin/products", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });
        if (!res.ok) {
          const data = await res.json().catch(() => ({}));
          setProductError(data?.error || "Failed to create product");
          return;
        }
        const created: Product = await res.json();
        setProducts((prev) => [created, ...prev]);
      } else {
        const res = await fetch(`/api/admin/products/${editingProductId}`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });
        if (!res.ok) {
          const data = await res.json().catch(() => ({}));
          setProductError(data?.error || "Failed to update product");
          return;
        }
        const updated: Product = await res.json();
        setProducts((prev) =>
          prev.map((p) => (p.id === updated.id ? updated : p))
        );
      }
      resetProductForm();
    } catch (err) {
      console.error("Save product failed", err);
      setProductError("Something went wrong. Please try again.");
    }
  };

  const handleEditProduct = (product: Product) => {
    setEditingProductId(product.id);
    setProductName(product.name);
    setProductPrice(product.price);
    setProductCategory(product.category);
    setProductIsVeg(product.is_veg);
    setProductImageUrl(product.image_url || "");
    setProductDescription(product.description || "");
  };

  const handleDeleteProduct = async (id: number) => {
    if (!confirm("Delete this product?")) return;
    try {
      const res = await fetch(`/api/admin/products/${id}`, {
        method: "DELETE",
      });
      if (!res.ok) return;
      setProducts((prev) => prev.filter((p) => p.id !== id));
    } catch (err) {
      console.error("Delete product failed", err);
    }
  };

  if (!authed) {
    return (
      <div style={{ maxWidth: 400, margin: "3rem auto", padding: "1.5rem" }}>
        <h2 style={{ fontSize: "1.8rem", marginBottom: "1rem" }}>Admin login</h2>
        <p style={{ fontSize: "0.9rem", opacity: 0.8, marginBottom: "1rem" }}>
          Enter the admin email and password to access the dashboard.
        </p>
        {loginError && (
          <p style={{ color: "#b91c1c", fontSize: "0.85rem", marginBottom: "0.75rem" }}>
            {loginError}
          </p>
        )}
        <form
          onSubmit={handleLogin}
          style={{ display: "grid", gap: "0.75rem" }}
        >
          <div>
            <label
              style={{
                display: "block",
                fontSize: "0.9rem",
                marginBottom: "0.25rem",
              }}
            >
              Email
            </label>
            <input
              type="email"
              value={loginEmail}
              onChange={(e) => setLoginEmail(e.target.value)}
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
              style={{
                display: "block",
                fontSize: "0.9rem",
                marginBottom: "0.25rem",
              }}
            >
              Password
            </label>
            <input
              type="password"
              value={loginPassword}
              onChange={(e) => setLoginPassword(e.target.value)}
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
            Login as admin
          </button>
        </form>
      </div>
    );
  }

  return (
    <div style={{ maxWidth: 1100, margin: "0 auto", padding: "1.5rem" }}>
      <h2 style={{ fontSize: "2rem", marginBottom: "0.5rem" }}>Admin dashboard</h2>
      <p style={{ marginBottom: "1rem", color: "#4b5563", fontSize: "0.95rem" }}>
        Manage products, view users and see recent orders.
      </p>

      <div
        style={{
          display: "flex",
          gap: "0.5rem",
          marginBottom: "1.25rem",
          borderBottom: "1px solid #e5e7eb",
          paddingBottom: "0.5rem",
        }}
      >
        {["products", "users", "orders"].map((tab) => (
          <button
            key={tab}
            type="button"
            onClick={() => setActiveTab(tab as any)}
            style={{
              padding: "0.35rem 0.9rem",
              borderRadius: 9999,
              border: "none",
              backgroundColor:
                activeTab === tab ? "#16a34a" : "rgba(243,244,246,1)",
              color: activeTab === tab ? "white" : "#111827",
              fontSize: "0.9rem",
              cursor: "pointer",
            }}
          >
            {tab === "products"
              ? "Products"
              : tab === "users"
              ? "Users"
              : "Orders"}
          </button>
        ))}
      </div>

      {activeTab === "products" && (
        <section>
          <h3 style={{ fontSize: "1.4rem", marginBottom: "0.75rem" }}>
            Products
          </h3>

          <form
            onSubmit={handleSaveProduct}
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(2, minmax(0, 1fr))",
              gap: "0.75rem 1rem",
              marginBottom: "1rem",
              padding: "0.75rem 1rem",
              borderRadius: 12,
              border: "1px solid #e5e7eb",
              backgroundColor: "#f9fafb",
            }}
          >
            <div>
              <label style={{ fontSize: "0.85rem", display: "block" }}>Name</label>
              <input
                value={productName}
                onChange={(e) => setProductName(e.target.value)}
                style={{
                  width: "100%",
                  padding: "0.35rem 0.5rem",
                  borderRadius: 6,
                  border: "1px solid #d1d5db",
                }}
              />
            </div>
            <div>
              <label style={{ fontSize: "0.85rem", display: "block" }}>Price</label>
              <input
                type="number"
                value={productPrice}
                onChange={(e) =>
                  setProductPrice(e.target.value === "" ? "" : Number(e.target.value))
                }
                style={{
                  width: "100%",
                  padding: "0.35rem 0.5rem",
                  borderRadius: 6,
                  border: "1px solid #d1d5db",
                }}
              />
            </div>
            <div>
              <label style={{ fontSize: "0.85rem", display: "block" }}>
                Category
              </label>
              <select
                value={productCategory}
                onChange={(e) => setProductCategory(e.target.value)}
                style={{
                  width: "100%",
                  padding: "0.35rem 0.5rem",
                  borderRadius: 6,
                  border: "1px solid #d1d5db",
                  backgroundColor: "white",
                }}
              >
                <option value="Starters">Starters</option>
                <option value="Mains">Mains</option>
                <option value="Desserts">Desserts</option>
                <option value="Drinks">Drinks</option>
              </select>
            </div>
            <div>
              <label style={{ fontSize: "0.85rem", display: "block" }}>Type</label>
              <select
                value={productIsVeg}
                onChange={(e) => setProductIsVeg(Number(e.target.value) as 0 | 1)}
                style={{
                  width: "100%",
                  padding: "0.35rem 0.5rem",
                  borderRadius: 6,
                  border: "1px solid #d1d5db",
                  backgroundColor: "white",
                }}
              >
                <option value={1}>Veg</option>
                <option value={0}>Non-veg</option>
              </select>
            </div>
            <div style={{ gridColumn: "span 2" }}>
              <label style={{ fontSize: "0.85rem", display: "block" }}>
                Image URL
              </label>
              <input
                value={productImageUrl}
                onChange={(e) => setProductImageUrl(e.target.value)}
                style={{
                  width: "100%",
                  padding: "0.35rem 0.5rem",
                  borderRadius: 6,
                  border: "1px solid #d1d5db",
                }}
              />
            </div>
            <div style={{ gridColumn: "span 2" }}>
              <label style={{ fontSize: "0.85rem", display: "block" }}>
                Description
              </label>
              <textarea
                value={productDescription}
                onChange={(e) => setProductDescription(e.target.value)}
                style={{
                  width: "100%",
                  padding: "0.35rem 0.5rem",
                  borderRadius: 6,
                  border: "1px solid #d1d5db",
                  minHeight: 60,
                }}
              />
            </div>
            {productError && (
              <div style={{ gridColumn: "span 2", color: "#b91c1c", fontSize: "0.85rem" }}>
                {productError}
              </div>
            )}
            <div style={{ gridColumn: "span 2", textAlign: "right" }}>
              {editingProductId && (
                <button
                  type="button"
                  onClick={resetProductForm}
                  style={{
                    marginRight: "0.5rem",
                    padding: "0.4rem 0.9rem",
                    borderRadius: 9999,
                    border: "1px solid #9ca3af",
                    backgroundColor: "white",
                    cursor: "pointer",
                    fontSize: "0.85rem",
                  }}
                >
                  Cancel
                </button>
              )}
              <button
                type="submit"
                style={{
                  padding: "0.5rem 1.2rem",
                  borderRadius: 9999,
                  border: "none",
                  backgroundColor: "#16a34a",
                  color: "white",
                  fontWeight: 600,
                  cursor: "pointer",
                  fontSize: "0.9rem",
                }}
              >
                {editingProductId ? "Update product" : "Add product"}
              </button>
            </div>
          </form>

          {loadingProducts ? (
            <p>Loading products…</p>
          ) : products.length === 0 ? (
            <p style={{ color: "#6b7280" }}>No products found.</p>
          ) : (
            <table
              style={{
                width: "100%",
                borderCollapse: "collapse",
                fontSize: "0.9rem",
              }}
            >
              <thead style={{ backgroundColor: "#f9fafb" }}>
                <tr>
                  <th style={{ textAlign: "left", padding: "0.5rem" }}>Name</th>
                  <th style={{ textAlign: "left", padding: "0.5rem" }}>Category</th>
                  <th style={{ textAlign: "right", padding: "0.5rem" }}>Price</th>
                  <th style={{ textAlign: "center", padding: "0.5rem" }}>Type</th>
                  <th style={{ textAlign: "right", padding: "0.5rem" }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {products.map((p) => (
                  <tr key={p.id}>
                    <td style={{ padding: "0.5rem", borderTop: "1px solid #e5e7eb" }}>
                      {p.name}
                    </td>
                    <td style={{ padding: "0.5rem", borderTop: "1px solid #e5e7eb" }}>
                      {p.category}
                    </td>
                    <td
                      style={{
                        padding: "0.5rem",
                        borderTop: "1px solid #e5e7eb",
                        textAlign: "right",
                      }}
                    >
                      {formatCurrency(p.price)}
                    </td>
                    <td
                      style={{
                        padding: "0.5rem",
                        borderTop: "1px solid #e5e7eb",
                        textAlign: "center",
                      }}
                    >
                      {p.is_veg ? "Veg" : "Non-veg"}
                    </td>
                    <td
                      style={{
                        padding: "0.5rem",
                        borderTop: "1px solid #e5e7eb",
                        textAlign: "right",
                      }}
                    >
                      <button
                        type="button"
                        onClick={() => handleEditProduct(p)}
                        style={{
                          marginRight: "0.4rem",
                          padding: "0.25rem 0.7rem",
                          borderRadius: 9999,
                          border: "1px solid #9ca3af",
                          backgroundColor: "white",
                          fontSize: "0.8rem",
                          cursor: "pointer",
                        }}
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteProduct(p.id)}
                        style={{
                          padding: "0.25rem 0.7rem",
                          borderRadius: 9999,
                          border: "1px solid #ef4444",
                          backgroundColor: "white",
                          color: "#ef4444",
                          fontSize: "0.8rem",
                          cursor: "pointer",
                        }}
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </section>
      )}

      {activeTab === "users" && (
        <section>
          <h3 style={{ fontSize: "1.4rem", marginBottom: "0.75rem" }}>Users</h3>
          {loadingUsers ? (
            <p>Loading users…</p>
          ) : users.length === 0 ? (
            <p style={{ color: "#6b7280" }}>No users found.</p>
          ) : (
            <table
              style={{
                width: "100%",
                borderCollapse: "collapse",
                fontSize: "0.9rem",
              }}
            >
              <thead style={{ backgroundColor: "#f9fafb" }}>
                <tr>
                  <th style={{ textAlign: "left", padding: "0.5rem" }}>Name</th>
                  <th style={{ textAlign: "left", padding: "0.5rem" }}>Email</th>
                  <th style={{ textAlign: "center", padding: "0.5rem" }}>Role</th>
                  <th style={{ textAlign: "left", padding: "0.5rem" }}>Joined</th>
                </tr>
              </thead>
              <tbody>
                {users.map((u) => (
                  <tr key={u.id}>
                    <td style={{ padding: "0.5rem", borderTop: "1px solid #e5e7eb" }}>
                      {u.name}
                    </td>
                    <td style={{ padding: "0.5rem", borderTop: "1px solid #e5e7eb" }}>
                      {u.email}
                    </td>
                    <td
                      style={{
                        padding: "0.5rem",
                        borderTop: "1px solid #e5e7eb",
                        textAlign: "center",
                        textTransform: "capitalize",
                      }}
                    >
                      {u.role}
                    </td>
                    <td
                      style={{
                        padding: "0.5rem",
                        borderTop: "1px solid #e5e7eb",
                      }}
                    >
                      {formatDateTime(u.created_at)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </section>
      )}

      {activeTab === "orders" && (
        <section>
          <h3 style={{ fontSize: "1.4rem", marginBottom: "0.75rem" }}>Orders</h3>
          {loadingOrders ? (
            <p>Loading orders…</p>
          ) : orders.length === 0 ? (
            <p style={{ color: "#6b7280" }}>No orders found.</p>
          ) : (
            <table
              style={{
                width: "100%",
                borderCollapse: "collapse",
                fontSize: "0.9rem",
              }}
            >
              <thead style={{ backgroundColor: "#f9fafb" }}>
                <tr>
                  <th style={{ textAlign: "left", padding: "0.5rem" }}>ID</th>
                  <th style={{ textAlign: "left", padding: "0.5rem" }}>Customer</th>
                  <th style={{ textAlign: "left", padding: "0.5rem" }}>Items</th>
                  <th style={{ textAlign: "right", padding: "0.5rem" }}>Total</th>
                  <th style={{ textAlign: "left", padding: "0.5rem" }}>Date</th>
                </tr>
              </thead>
              <tbody>
                {orders.map((o) => (
                  <tr key={o.id}>
                    <td style={{ padding: "0.5rem", borderTop: "1px solid #e5e7eb" }}>
                      {o.id}
                    </td>
                    <td style={{ padding: "0.5rem", borderTop: "1px solid #e5e7eb" }}>
                      {o.customer_name || "Guest"}
                      {o.customer_phone && (
                        <span style={{ display: "block", color: "#6b7280" }}>
                          {o.customer_phone}
                        </span>
                      )}
                    </td>
                    <td
                      style={{
                        padding: "0.5rem",
                        borderTop: "1px solid #e5e7eb",
                        maxWidth: 260,
                      }}
                    >
                      {o.items
                        .map((it) => `${it.name} × ${it.quantity}`)
                        .join(", ")}
                    </td>
                    <td
                      style={{
                        padding: "0.5rem",
                        borderTop: "1px solid #e5e7eb",
                        textAlign: "right",
                      }}
                    >
                      {formatCurrency(o.total)}
                    </td>
                    <td
                      style={{
                        padding: "0.5rem",
                        borderTop: "1px solid #e5e7eb",
                      }}
                    >
                      {formatDateTime(o.created_at)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </section>
      )}
    </div>
  );
}
