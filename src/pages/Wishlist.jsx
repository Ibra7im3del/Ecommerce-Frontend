import React, { useContext } from "react";
import ProductCard from "../components/ProductCard";
import { CartContext } from "../context/CartContext";
import { WishlistContext } from "../context/WishlistContext";
import { Loader2, Heart } from "lucide-react";

export default function Wishlist({ lang = "ar" }) {
  const { addToCart } = useContext(CartContext);
  const { items, loading } = useContext(WishlistContext);

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-[60vh]">
        <Loader2 className="w-10 h-10 animate-spin text-yellow-700" />
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold mb-8 text-center text-gray-900 dark:text-white flex items-center justify-center gap-2">
        <Heart className="w-8 h-8 text-red-500 fill-red-500" />
        {lang === "ar" ? "قائمة المفضلة" : "My Wishlist"}
      </h1>

      {items.length === 0 ? (
        <p className="text-center text-gray-500 dark:text-gray-400 py-12 text-lg">
          {lang === "ar" ? "قائمة المفضلة فارغة حالياً" : "Your wishlist is empty"}
        </p>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
          {items.map((item) => (
            <ProductCard
              key={item.id}
              product={item.product}
              addToCart={addToCart}
              lang={lang}
            />
          ))}
        </div>
      )}
    </div>
  );
}
