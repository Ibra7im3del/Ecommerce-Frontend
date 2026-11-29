import React, { useContext, useState } from "react";
import { useNavigate } from "react-router-dom";
import { ShoppingCart, Heart } from "lucide-react";
import { AuthContext } from "../context/AuthContext";
import { WishlistContext } from "../context/WishlistContext";
import useAddToCart from "../hooks/useAddToCart";
import { formatPrice, productName, productDescription } from "../utils/format";
const PLACEHOLDER = "https://via.placeholder.com/300x200?text=No+Image";

function ProductCard({ product, lang = "ar" }) {
  const navigate = useNavigate();
  const { isLoggedIn } = useContext(AuthContext);
  const { isWishlisted, toggle } = useContext(WishlistContext);
  const addToCart = useAddToCart(lang);
  const [busy, setBusy] = useState(false);

  const wishlisted = isWishlisted(product.id);
  const outOfStock =
    typeof product.stockQuantity === "number" && product.stockQuantity < 1;

  const handleWishlist = async (e) => {
    e.stopPropagation(); // يمنع فتح صفحة التفاصيل عند النقر على القلب

    if (!isLoggedIn) {
      navigate("/login");
      return;
    }

    if (busy) return;
    setBusy(true);
    try {
      await toggle(product.id);
    } catch (err) {
      console.error("Error toggling wishlist:", err);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div
      onClick={() => navigate(`/products/${product.id}`)}
      className="bg-white dark:bg-slate-900 border border-stone-200 dark:border-slate-800 rounded-2xl overflow-hidden shadow-sm hover:shadow-lg transition-all duration-300 cursor-pointer relative group"
    >
      <button
        onClick={handleWishlist}
        disabled={busy}
        className="absolute top-3 end-3 z-10 p-2.5 rounded-full bg-white dark:bg-gray-800 shadow-md hover:scale-110 transition-transform disabled:opacity-60"
        title={lang === "ar" ? "المفضلة" : "Wishlist"}
      >
        <Heart
          className={`w-5 h-5 transition-colors ${
            wishlisted
              ? "text-red-500 fill-red-500"
              : "text-gray-400 hover:text-red-500"
          }`}
        />
      </button>

      <div className="w-full h-48 bg-gray-200 dark:bg-gray-700 overflow-hidden relative">
        <img
          src={product.imageUrl || product.pictureUrl || PLACEHOLDER}
         alt={productName(product, lang)}
          onError={(e) => {
            e.target.onerror = null;
            e.target.src = PLACEHOLDER;
          }}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
        />
        {outOfStock && (
          <span className="absolute bottom-2 start-2 bg-red-600 text-white text-xs font-bold px-2 py-1 rounded-xl">
            {lang === "ar" ? "نفد المخزون" : "Out of stock"}
          </span>
        )}
      </div>

      <div className="p-4">
        <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-1 truncate">
         {productName(product, lang)}
        </h3>
        <p className="text-sm text-gray-600 dark:text-gray-300 line-clamp-2 mb-4 h-10">
         {productDescription(product,lang)}. 
        </p>

        <div className="flex items-center justify-between gap-2 pt-2 border-t border-gray-100 dark:border-gray-700">
          <span className="text-lg font-extrabold text-gray-900 dark:text-white">
            {formatPrice(product.price, lang, { short: true })}
          </span>
          <button
            onClick={(e) => {
              e.stopPropagation();
              addToCart(product);
            }}
            disabled={outOfStock}
            className="flex items-center gap-2 bg-slate-950 hover:bg-slate-700 active:scale-95 text-white dark:bg-white dark:text-slate-950 dark:hover:bg-stone-200 text-sm font-bold px-3 py-2 rounded-full shadow-sm transition-all disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <ShoppingCart className="w-4 h-4" />
            {lang === "ar" ? "إضافة للسلة" : "Add to Cart"}
          </button>
        </div>
      </div>
    </div>
  );
}

export default React.memo(ProductCard);
