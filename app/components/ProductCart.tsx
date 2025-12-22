"use client";
import React from "react";
import { useCart } from "../CartContext";
import { useNotification } from "../NotificationContext";
type ProductCartProps = {
  id: number;
  name: string;
  price: number;
};

const ProductCart: React.FC<ProductCartProps> = ({ id, name, price }) => {
  const { addItem } = useCart();
  const { showNotification } = useNotification();

  const handleClick = () => {
    addItem({ id, name, price });
    showNotification(`${name} added to cart`);
  };

  return (
    <button
      onClick={handleClick}
      className="button-primary"
      style={{
        padding: "0.4rem 0.9rem",
        borderRadius: 9999,
        border: "none",
        backgroundColor: "#ea580c",
        color: "white",
        fontWeight: 600,
        cursor: "pointer",
        fontSize: "0.85rem",
      }}
    >
      Add to cart
    </button>
  );
};

export default ProductCart;
