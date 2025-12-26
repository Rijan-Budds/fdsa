"use client";
import React, { useState, useEffect } from "react";
import ProductCart from "./components/ProductCart";
import { useSearch } from "./SearchContext";
import Image from "next/image";

type MenuItem = {
  id: number;
  name: string;
  category: string;
  is_veg: boolean;
  description: string;
  price: number;
  image_url: string;
};

export default function Page() {
  const { query } = useSearch();
  const [vegFilter, setVegFilter] = useState<"all" | "veg" | "non-veg">(
    "all"
  );
  const [heroHovered, setHeroHovered] = useState(false);
  const [menuItems, setMenuItems] = useState<MenuItem[]>([]);
  const normalizedQuery = query.trim().toLowerCase();

  useEffect(() => {
    const fetchProducts = async () => {
      const res = await fetch("/api/products");
      if (res.ok) {
        const data = await res.json();
        setMenuItems(data);
      }
    };
    fetchProducts();
  }, []);
  return (
    <div style={{ padding: "1.5rem 1.5rem" }}>
      {/* Hero Section with background image */}
      <section
        onMouseEnter={() => setHeroHovered(true)}
        onMouseLeave={() => setHeroHovered(false)}
        style={{
          position: "relative",
          marginBottom: "2rem",
          borderRadius: "1rem",
          overflow: "hidden",
          minHeight: 320,
          backgroundImage:
            "url('https://images.pexels.com/photos/958545/pexels-photo-958545.jpeg?auto=compress&cs=tinysrgb&w=1200')",
          backgroundSize: "cover",
          backgroundPosition: "center",
          transform: heroHovered ? "scale(1.05)" : "scale(1)",
          transition: "transform 0.6s ease-out",
          willChange: "transform",
        }}
      >
        <div
          style={{
            position: "absolute",
            inset: 0,
            background:
              "linear-gradient(120deg, rgba(0,0,0,0.4), rgba(0,0,0,0.15))",
          }}
        />
        <div
          style={{
            position: "relative",
            zIndex: 1,
            textAlign: "center",
            padding: "3rem 1.25rem",
            color: "white",
          }}
        >
          <h2 style={{ fontSize: "2.25rem", marginBottom: "0.75rem" }}>
            Order delicious food online
          </h2>
          <p
            style={{
              fontSize: "1rem",
              opacity: 0.95,
              marginBottom: "1.5rem",
            }}
          >
            Fresh meals, hot and ready, delivered to your door.
          </p>
          <button
            className="button-primary"
            style={{
              padding: "0.75rem 1.5rem",
              borderRadius: 9999,
              border: "none",
              backgroundColor: "#16a34a",
              color: "white",
              fontWeight: 600,
              cursor: "pointer",
            }}
          >
            Order Now
          </button>
        </div>
      </section>

      {/* Veg / Non-veg filter */}
      <div
        style={{
          display: "flex",
          gap: "0.5rem",
          marginBottom: "1rem",
          alignItems: "center",
          flexWrap: "wrap",
        }}
      >
        <span style={{ fontSize: "0.9rem" }}>Filter:</span>
        {["all", "veg", "non-veg"].map((value) => (
          <button
            key={value}
            type="button"
            onClick={() => setVegFilter(value as "all" | "veg" | "non-veg")}
            className={value === "all" ? undefined : "button-primary"}
            style={{
              padding: "0.3rem 0.8rem",
              borderRadius: 9999,
              border:
                vegFilter === value ? "none" : "1px solid rgba(148,163,184,0.9)",
              backgroundColor:
                vegFilter === value ? "#16a34a" : "rgba(255,255,255,0.9)",
              color: vegFilter === value ? "white" : "#111827",
              fontSize: "0.8rem",
              cursor: "pointer",
            }}
          >
            {value === "all"
              ? "All"
              : value === "veg"
              ? "Veg"
              : "Non-veg"}
          </button>
        ))}
      </div>

      {/* Menu Sections by Category */}
      <div id="menu">
        {(["Starters", "Mains", "Desserts", "Drinks"] as const).map(
          (category) => {
            const itemsInCategory = menuItems.filter((item) => {
              if (item.category !== category) return false;

              const matchesSearch =
                normalizedQuery === "" ||
                item.name.toLowerCase().includes(normalizedQuery) ||
                (item.description &&
                  item.description.toLowerCase().includes(normalizedQuery));

              const matchesVegFilter =
                vegFilter === "all" ||
                (vegFilter === "veg" && item.is_veg) ||
                (vegFilter === "non-veg" && !item.is_veg);

              return matchesSearch && matchesVegFilter;
            });

            if (itemsInCategory.length === 0) {
              return null;
            }

            return (
              <section key={category} style={{ marginBottom: "2rem" }}>
                <h3 style={{ fontSize: "1.5rem", marginBottom: "1rem" }}>
                  {category}
                </h3>
                <div
                  style={{
                    display: "grid",
                    gridTemplateColumns: "repeat(3, minmax(0, 1fr))",
                    gap: "1.25rem",
                  }}
                >
                  {itemsInCategory.map((item) => (
                    <article
                      key={item.id}
                      className="menu-card"
                      style={{
                        background: "white",
                        borderRadius: "0.9rem",
                        overflow: "hidden",
                        boxShadow: "0 4px 12px rgba(0,0,0,0.08)",
                        display: "flex",
                        flexDirection: "column",
                        minHeight: 260,
                      }}
                    >
                      <div
                        style={{
                          width: "100%",
                          height: 150,
                          overflow: "hidden",
                        }}
                      >
                        <img
                          src={item.image_url ?? ""}
                          alt={item.name}
                          style={{
                            width: "100%",
                            height: "100%",
                            objectFit: "cover",
                          }}
                        />
                      </div>
                      <div
                        style={{ padding: "0.85rem 1rem", flexGrow: 1 }}
                      >
                        <h4
                          style={{
                            fontSize: "1.1rem",
                            marginBottom: "0.25rem",
                          }}
                        >
                          {item.name}
                        </h4>
                        <p
                          style={{
                            fontSize: "0.9rem",
                            opacity: 0.85,
                            marginBottom: "0.5rem",
                          }}
                        >
                          {item.description}
                        </p>
                        <div
                          style={{
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "space-between",
                            marginTop: "0.5rem",
                          }}
                        >
                          <div
                            style={{
                              display: "flex",
                              alignItems: "center",
                              gap: 8,
                            }}
                          >
                            <span style={{ fontWeight: 600 }}>
                              रु {item.price}
                            </span>
                            <span
                              style={{
                                display: "inline-flex",
                                alignItems: "center",
                                gap: 4,
                                fontSize: "0.75rem",
                                color: "#4b5563",
                              }}
                            >
                              <span
                                style={{
                                  width: 10,
                                  height: 10,
                                  borderRadius: 9999,
                                  border: "1px solid #4b5563",
                                  backgroundColor: item.is_veg
                                    ? "#16a34a"
                                    : "#b91c1c",
                                }}
                              />
                              <span>{item.is_veg ? "Veg" : "Non-veg"}</span>
                            </span>
                          </div>
                          <ProductCart
                            id={item.id}
                            name={item.name}
                            price={item.price}
                          />
                        </div>
                      </div>
                    </article>
                  ))}
                </div>
              </section>
            );
          }
        )}
      </div>
    </div>
  );
}
