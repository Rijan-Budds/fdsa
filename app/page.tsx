"use client";
import React, { useState } from "react";
import ProductCart from "./components/ProductCart";
import { useSearch } from "./SearchContext";
import Image from "next/image"

const MENU_ITEMS = [
  // Starters
  {
    id: 1,
    name: "Cheese Garlic Bread",
    category: "Starters",
    isVeg: true,
    description: "Toasted bread topped with garlic butter and melted cheese.",
    price: 149,
    image:
      "https://images.pexels.com/photos/4109133/pexels-photo-4109133.jpeg?auto=compress&cs=tinysrgb&w=600",
  },
  {
    id: 2,
    name: "BBQ Chicken Wings",
    category: "Mains",
    isVeg: false,
    description: "Smoky barbecue wings with a side of ranch dip.",
    price: 299,
    image:
      "https://images.pexels.com/photos/4109132/pexels-photo-4109132.jpeg?auto=compress&cs=tinysrgb&w=600",
  },
  {
    id: 3,
    name: "Paneer Tikka Skewers",
    category: "Mains",
    isVeg: true,
    description: "Grilled paneer cubes with peppers and onions.",
    price: 249,
    image:
      "https://images.pexels.com/photos/6605647/pexels-photo-6605647.jpeg?auto=compress&cs=tinysrgb&w=600",
  },
  {
    id: 19,
    name: "Fresh Garden Salad",
    category: "Starters",
    isVeg: true,
    description: "Mixed greens with tomatoes, cucumbers, and a light dressing.",
    price: 129,
    image:
      "https://images.pexels.com/photos/1640777/pexels-photo-1640777.jpeg?auto=compress&cs=tinysrgb&w=600",
  },
  {
    id: 20,
    name: "Tomato Soup",
    category: "Starters",
    isVeg: true,
    description: "Creamy tomato soup served with croutons.",
    price: 99,
    image:
      "https://images.pexels.com/photos/4109990/pexels-photo-4109990.jpeg?auto=compress&cs=tinysrgb&w=600",
  },

  // Mains
  {
    id: 22,
    name: "Veg Momos",
    category: "Mains",
    isVeg: true,
    description:
      "Steamed dumplings stuffed with vegetables and served with chutney.",
    price: 149,
    image:
      "https://images.pexels.com/photos/884600/pexels-photo-884600.jpeg?auto=compress&cs=tinysrgb&w=600",
  },
  {
    id: 23,
    name: "Chicken Momos",
    category: "Mains",
    isVeg: false,
    description:
      "Steamed dumplings stuffed with chicken and served with spicy chutney.",
    price: 179,
    image:
      "https://images.pexels.com/photos/884600/pexels-photo-884600.jpeg?auto=compress&cs=tinysrgb&w=600",
  },
  {
    id: 24,
    name: "Veg Chowmein",
    category: "Mains",
    isVeg: true,
    description: "Stir-fried noodles with vegetables and soy sauce.",
    price: 159,
    image:
      "https://images.pexels.com/photos/2474661/pexels-photo-2474661.jpeg?auto=compress&cs=tinysrgb&w=600",
  },
  {
    id: 25,
    name: "Chicken Chowmein",
    category: "Mains",
    isVeg: false,
    description: "Stir-fried noodles with chicken and mixed vegetables.",
    price: 189,
    image:
      "https://images.pexels.com/photos/2474661/pexels-photo-2474661.jpeg?auto=compress&cs=tinysrgb&w=600",
  },
  {
    id: 4,
    name: "Margherita Pizza",
    category: "Mains",
    isVeg: true,
    description: "Classic pizza with fresh mozzarella, basil & tomatoes.",
    price: 299,
    image:
      "https://images.pexels.com/photos/4109080/pexels-photo-4109080.jpeg?auto=compress&cs=tinysrgb&w=600",
  },
  {
    id: 5,
    name: "Spicy Chicken Burger",
    category: "Mains",
    isVeg: false,
    description: "Crispy chicken with spicy mayo and fresh lettuce.",
    price: 249,
    image:
      "https://images.pexels.com/photos/1639557/pexels-photo-1639557.jpeg?auto=compress&cs=tinysrgb&w=600",
  },
  {
    id: 6,
    name: "Pasta Alfredo",
    category: "Mains",
    isVeg: true,
    description: "Creamy Alfredo sauce with parmesan and garlic.",
    price: 279,
    image:
      "https://images.pexels.com/photos/1279330/pexels-photo-1279330.jpeg?auto=compress&cs=tinysrgb&w=600",
  },
  {
    id: 7,
    name: "Chicken Biryani",
    category: "Mains",
    isVeg: false,
    description: "Fragrant basmati rice cooked with marinated chicken and spices.",
    price: 349,
    image:
      "https://images.pexels.com/photos/1267320/pexels-photo-1267320.jpeg?auto=compress&cs=tinysrgb&w=600",
  },
  {
    id: 8,
    name: "Veggie Biryani",
    category: "Mains",
    isVeg: true,
    description: "Basmati rice with mixed vegetables and aromatic spices.",
    price: 299,
    image:
      "https://images.pexels.com/photos/1640770/pexels-photo-1640770.jpeg?auto=compress&cs=tinysrgb&w=600",
  },

  // Desserts
  {
    id: 9,
    name: "Chocolate Lava Cake",
    category: "Desserts",
    isVeg: true,
    description: "Warm chocolate cake with a gooey molten center.",
    price: 199,
    image:
      "https://images.pexels.com/photos/4109998/pexels-photo-4109998.jpeg?auto=compress&cs=tinysrgb&w=600",
  },
  {
    id: 10,
    name: "Vanilla Ice Cream Sundae",
    category: "Desserts",
    isVeg: true,
    description: "Vanilla ice cream with chocolate sauce and nuts.",
    price: 149,
    image:
      "https://images.pexels.com/photos/1352278/pexels-photo-1352278.jpeg?auto=compress&cs=tinysrgb&w=600",
  },
  {
    id: 21,
    name: "Candy & Chocolates",
    category: "Desserts",
    isVeg: true,
    description: "Assorted candies and bite-sized chocolates in one box.",
    price: 179,
    image:
      "https://images.pexels.com/photos/2987460/pexels-photo-2987460.jpeg?auto=compress&cs=tinysrgb&w=600",
  },

  // Drinks
  {
    id: 11,
    name: "Coca Cola (330ml)",
    category: "Drinks",
    isVeg: true,
    description: "Chilled fizzy cola.",
    price: 60,
    image:
      "https://images.pexels.com/photos/1552630/pexels-photo-1552630.jpeg?auto=compress&cs=tinysrgb&w=600",
  },
  {
    id: 12,
    name: "Fresh Lime Soda",
    category: "Drinks",
    isVeg: true,
    description: "Refreshing lemon soda, sweet and salted.",
    price: 80,
    image:
      "https://images.pexels.com/photos/96974/pexels-photo-96974.jpeg?auto=compress&cs=tinysrgb&w=600",
  },
  {
    id: 13,
    name: "tea",
    category: "Drinks",
    isVeg: true,
    description: "soothing drink made by steeping dried leaves.",
    price: 40,
    image:
      "https://images.pexels.com/photos/1417945/pexels-photo-1417945.jpeg?auto=compress&cs=tinysrgb&w=600",
  },
  {
    id: 14,
    name: "Peach Iced Tea",
    category: "Drinks",
    isVeg: true,
    description: "Chilled iced tea with peach flavor.",
    price: 90,
    image:
      "https://www.freepik.com/free-photo/iced-apple-tea-drink-with-fresh-apples_10069439.htm#fromView=keyword&page=1&position=0&uuid=4873f5ee-cbf1-4299-835e-11cdc1ac3bdb&query=Peach+iced+tea",
  },
  {
    id: 15,
    name: "Fanta",
    category: "Drinks",
    isVeg: true,
    description: "Orange flavored soft drink (330ml).",
    price: 60,
    image:
      "https://images.pexels.com/photos/1842639/pexels-photo-1842639.jpeg?auto=compress&cs=tinysrgb&w=600",
  },
  {
    id: 16,
    name: "Sprite",
    category: "Drinks",
    isVeg: true,
    description: "Lemon-lime soft drink (330ml).",
    price: 60,
    image:
      "https://images.pexels.com/photos/96974/pexels-photo-96974.jpeg?auto=compress&cs=tinysrgb&w=600",
  },
  {
    id: 17,
    name: "Chocolate Milkshake",
    category: "Drinks",
    isVeg: true,
    description: "Thick chocolate milkshake with ice cream.",
    price: 120,
    image:
      "https://images.pexels.com/photos/4109999/pexels-photo-4109999.jpeg?auto=compress&cs=tinysrgb&w=600",
  },
  {
    id:18,
    name: "milk tea",
    category: "Drinks",
    isVeg: true,
    description: "Hot  spiced tea with milk.",
    price: 50,
    image: ""
  }
];

export default function Page() {
  const { query } = useSearch();
  const [vegFilter, setVegFilter] = useState<"all" | "veg" | "non-veg">(
    "all"
  );
  const [heroHovered, setHeroHovered] = useState(false);
  const normalizedQuery = query.trim().toLowerCase();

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
            const itemsInCategory = MENU_ITEMS.filter((item) => {
              if (item.category !== category) return false;

              const matchesSearch =
                normalizedQuery === "" ||
                item.name.toLowerCase().includes(normalizedQuery) ||
                item.description.toLowerCase().includes(normalizedQuery);

              const matchesVegFilter =
                vegFilter === "all" ||
                (vegFilter === "veg" && item.isVeg) ||
                (vegFilter === "non-veg" && !item.isVeg);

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
                          src={item.image}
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
                                  backgroundColor: item.isVeg ? "#16a34a" : "#b91c1c",
                                }}
                              />
                              <span>{item.isVeg ? "Veg" : "Non-veg"}</span>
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
