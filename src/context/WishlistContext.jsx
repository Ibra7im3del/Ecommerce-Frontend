import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";
import API from "../services/api";
import { AuthContext } from "./AuthContext";

export const WishlistContext = createContext();

export const WishlistProvider = ({ children }) => {
  const { isLoggedIn } = useContext(AuthContext);
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(false);

  const refresh = useCallback(async () => {
    if (!isLoggedIn) {
      setItems([]);
      return;
    }
    setLoading(true);
    try {
      const res = await API.get("/wishlist");
      setItems(res.data);
    } catch (err) {
      console.error("Error fetching wishlist:", err);
    } finally {
      setLoading(false);
    }
  }, [isLoggedIn]);

  useEffect(() => {
    refresh();
  }, [refresh]);

  const isWishlisted = (productId) =>
    items.some((item) => item.productId === productId);

  const toggle = async (productId) => {
    if (isWishlisted(productId)) {
      await API.delete(`/wishlist/${productId}`);
      setItems((prev) => prev.filter((item) => item.productId !== productId));
    } else {
      const res = await API.post("/wishlist", { productId });
      setItems((prev) =>
        prev.some((item) => item.productId === productId)
          ? prev
          : [res.data, ...prev]
      );
    }
  };

  return (
    <WishlistContext.Provider
      value={{ items, loading, isWishlisted, toggle, refresh }}
    >
      {children}
    </WishlistContext.Provider>
  );
};
