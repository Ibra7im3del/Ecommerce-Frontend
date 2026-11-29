import React, { createContext, useState, useEffect } from "react";

export const CartContext = createContext();

const loadCart = () => {
  try {
    const saved = JSON.parse(localStorage.getItem("cart") || "[]");
    return Array.isArray(saved) ? saved : [];
  } catch {
    return [];
  }
};

const hasStock = (item) => item.stock !== null && item.stock !== undefined;

export const CartProvider = ({ children }) => {
  const [cartItems, setCartItems] = useState(loadCart);

  useEffect(() => {
    localStorage.setItem("cart", JSON.stringify(cartItems));
  }, [cartItems]);

  // بترجّع: "added" | "max" (وصل لحد المخزون) | "out" (نفد المخزون)
  const addToCart = (product) => {
    const stock =
      typeof product.stockQuantity === "number" ? product.stockQuantity : null;
    const existing = cartItems.find((item) => item.id === product.id);

    if (existing) {
      if (hasStock(existing) && existing.quantity + 1 > existing.stock)
        return "max";

      setCartItems((prev) =>
        prev.map((item) =>
          item.id === product.id &&
          !(hasStock(item) && item.quantity + 1 > item.stock)
            ? { ...item, quantity: item.quantity + 1 }
            : item,
        ),
      );
      return "added";
    }

    if (stock !== null && stock < 1) return "out";

    setCartItems((prev) => {
      if (prev.some((item) => item.id === product.id)) return prev;
      return [
        ...prev,
        {
          id: product.id,
          name: product.name,
          nameAr: product.nameAr || "",
          price: Number(product.price) || 0,
          imageUrl: product.imageUrl || product.pictureUrl || "",
          stock,
          quantity: 1,
        },
      ];
    });
    return "added";
  };

  const removeFromCart = (productId) => {
    setCartItems((prev) => prev.filter((item) => item.id !== productId));
  };

  const clearCart = () => setCartItems([]);

  const updateQuantity = (id, quantity) => {
    if (quantity <= 0) {
      removeFromCart(id);
      return;
    }
    setCartItems((prev) =>
      prev.map((item) => {
        if (item.id !== id) return item;
        const capped = hasStock(item)
          ? Math.min(quantity, item.stock)
          : quantity;
        return { ...item, quantity: capped };
      }),
    );
  };

  const totalAmount = cartItems.reduce(
    (total, item) => total + item.price * item.quantity,
    0,
  );

  return (
    <CartContext.Provider
      value={{
        cartItems,
        addToCart,
        removeFromCart,
        clearCart,
        totalAmount,
        updateQuantity,
      }}
    >
      {children}
    </CartContext.Provider>
  );
};
