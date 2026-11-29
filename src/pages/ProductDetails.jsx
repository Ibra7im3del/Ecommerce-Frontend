import React, { useState, useEffect, useContext } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import API, { getApiError } from "../services/api";
import useAddToCart from "../hooks/useAddToCart";
import { formatPrice, productName, productDescription } from "../utils/format";
import { AuthContext } from "../context/AuthContext";
import ProductCard from "../components/ProductCard";
import { Loader2, ShoppingCart, Star, MessageSquarePlus } from "lucide-react";

const PLACEHOLDER = "https://via.placeholder.com/400x320?text=No+Image";

export default function ProductDetails({ lang = "ar" }) {
  const { id } = useParams();
  const navigate = useNavigate();
  const addToCart = useAddToCart(lang);
  const { isLoggedIn } = useContext(AuthContext);
  const ar = lang === "ar";

  const [product, setProduct] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [relatedProducts, setRelatedProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [reviewError, setReviewError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    let cancelled = false;

    const fetchData = async () => {
      setLoading(true);
      setProduct(null);
      setReviews([]);
      setRelatedProducts([]);

      try {
        const prodRes = await API.get(`/products/${id}`);
        if (cancelled) return;
        setProduct(prodRes.data);
      } catch (err) {
        console.error("Error fetching product:", err);
        if (!cancelled) setLoading(false);
        return;
      }

      // التقييمات والمنتجات المشابهة اختيارية: لو فشلوا الصفحة تفضل شغالة
      const [revRes, relRes] = await Promise.allSettled([
        API.get(`/products/${id}/reviews`),
        API.get(`/products/${id}/related`),
      ]);

      if (cancelled) return;
      if (revRes.status === "fulfilled") setReviews(revRes.value.data);
      if (relRes.status === "fulfilled") setRelatedProducts(relRes.value.data);
      setLoading(false);
    };

    fetchData();
    return () => {
      cancelled = true;
    };
  }, [id]);

  const handleAddReview = async (e) => {
    e.preventDefault();
    if (!comment.trim() || submitting) return;

    setSubmitting(true);
    setReviewError("");
    try {
      const response = await API.post(`/products/${id}/reviews`, {
        rating: Number(rating),
        comment: comment.trim(),
      });
      setReviews((prev) => [response.data, ...prev]);
      setComment("");
      setRating(5);
    } catch (err) {
      console.error("Error adding review:", err);
      setReviewError(
        getApiError(err, ar ? "تعذر إرسال التقييم، حاول مرة أخرى." : "Could not submit your review.")
      );
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-[60vh]">
        <Loader2 className="w-10 h-10 animate-spin text-yellow-700" />
      </div>
    );
  }

  if (!product) {
    return (
      <div className="text-center py-20 text-xl text-gray-500">
        {ar ? "المنتج غير موجود" : "Product not found"}
      </div>
    );
  }

  const price = Number(product.price) || 0;
  const outOfStock =
    typeof product.stockQuantity === "number" && product.stockQuantity < 1;

  return (
    <div className="container mx-auto px-4 py-10 max-w-7xl">
      <button
        onClick={() => navigate(-1)}
        className="mb-6 text-gray-600 dark:text-gray-300 hover:text-yellow-700 font-semibold flex items-center gap-2 cursor-pointer transition-colors"
      >
        {ar ? "← العودة للمنتجات" : "← Back to Products"}
      </button>

      <div className="max-w-4xl mx-auto space-y-12">
        <div className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-3xl p-6 md:p-8 shadow-lg">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div className="flex justify-center items-center bg-gray-50 dark:bg-gray-700/50 rounded-2xl p-4">
              <img
                src={product.imageUrl || product.pictureUrl || PLACEHOLDER}
                alt={productName(product, lang)}
                onError={(e) => {
                  e.target.onerror = null;
                  e.target.src = PLACEHOLDER;
                }}
                className="w-full h-80 object-cover rounded-xl shadow"
              />
            </div>

            <div className="flex flex-col justify-between">
              <div>
                <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-4">
                  {productName(product, lang)}
                </h1>
                <p className="text-gray-600 dark:text-gray-300 text-base leading-relaxed mb-4">
                 {productDescription(product, lang)}.
                </p>
                <p
                  className={`text-sm font-semibold ${
                    outOfStock ? "text-red-500" : "text-emerald-600 dark:text-emerald-400"
                  }`}
                >
                  {outOfStock
                    ? ar ? "نفد المخزون" : "Out of stock"
                    : typeof product.stockQuantity === "number"
                    ? ar ? `متوفر (${product.stockQuantity})` : `In stock (${product.stockQuantity})`
                    : ""}
                </p>
              </div>

              <div className="space-y-6 mt-6">
                <div className="text-3xl font-extrabold text-yellow-700 dark:text-yellow-300">
                  {formatPrice(price, lang, { fixed: true })}
                </div>
                <button
                  onClick={() => addToCart(product)}
                  disabled={outOfStock}
                  className="w-full flex items-center justify-center gap-2 bg-yellow-300 hover:bg-yellow-400 active:scale-95 text-slate-900 font-bold py-3.5 px-6 rounded-full transition-all cursor-pointer shadow-md disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <ShoppingCart className="w-5 h-5" />
                  {ar ? "إضافة إلى السلة" : "Add to Cart"}
                </button>
              </div>
            </div>
          </div>
        </div>

        <div className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-3xl p-6 md:p-8 shadow-lg">
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-6 flex items-center gap-2">
            <Star className="w-6 h-6 text-yellow-500 fill-yellow-500" />
            {ar ? "تقييمات العملاء" : "Customer Reviews"}
          </h2>

          {isLoggedIn ? (
            <form
              onSubmit={handleAddReview}
              className="mb-8 bg-gray-50 dark:bg-gray-700/40 p-6 rounded-xl border border-gray-200 dark:border-gray-600"
            >
              <h3 className="text-lg font-semibold text-gray-800 dark:text-white mb-4">
                {ar ? "أضف تقييمك" : "Add a Review"}
              </h3>

              {reviewError && (
                <div className="mb-4 p-3 text-sm bg-red-500/10 border border-red-500/20 text-red-600 dark:text-red-400 rounded-xl">
                  {reviewError}
                </div>
              )}

              <select
                value={rating}
                onChange={(e) => setRating(e.target.value)}
                className="w-full p-3 rounded-xl border border-gray-300 dark:border-gray-600 dark:bg-gray-800 dark:text-white mb-4"
              >
                <option value="5">⭐⭐⭐⭐⭐ (5/5)</option>
                <option value="4">⭐⭐⭐⭐ (4/5)</option>
                <option value="3">⭐⭐⭐ (3/5)</option>
                <option value="2">⭐⭐ (2/5)</option>
                <option value="1">⭐ (1/5)</option>
              </select>
              <textarea
                rows="3"
                maxLength={1000}
                placeholder={ar ? "...اكتب رأيك في المنتج" : "Write your review..."}
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                className="w-full p-3 rounded-xl border border-gray-300 dark:border-gray-600 dark:bg-gray-800 dark:text-white mb-4"
                required
              ></textarea>
              <button
                type="submit"
                disabled={submitting}
                className="flex items-center gap-2 bg-yellow-300 hover:bg-yellow-400 text-slate-900 font-semibold py-2.5 px-5 rounded-full transition-colors cursor-pointer shadow disabled:opacity-60"
              >
                <MessageSquarePlus className="w-5 h-5" />
                {ar ? "إرسال التقييم" : "Submit Review"}
              </button>
            </form>
          ) : (
            <p className="mb-8 text-sm text-gray-600 dark:text-gray-300 bg-gray-50 dark:bg-gray-700/40 p-4 rounded-xl border border-gray-200 dark:border-gray-600">
              {ar ? "سجّل دخولك عشان تضيف تقييم. " : "Please sign in to add a review. "}
              <Link to="/login" className="text-yellow-700 dark:text-yellow-300 font-bold hover:underline">
                {ar ? "تسجيل الدخول" : "Sign in"}
              </Link>
            </p>
          )}

          {reviews.length === 0 ? (
            <p className="text-gray-500 dark:text-gray-400 text-center py-6">
              {ar
                ? "!لا توجد تقييمات بعد. كن أول من يقيم هذا المنتج"
                : "No reviews yet. Be the first to review!"}
            </p>
          ) : (
            <div className="space-y-4">
              {reviews.map((rev) => (
                <div
                  key={rev.id}
                  className="p-4 rounded-xl border border-gray-100 dark:border-gray-700/60 bg-white dark:bg-gray-800/50"
                >
                  <div className="flex items-center justify-between mb-2">
                    <span className="font-bold text-gray-900 dark:text-white">{rev.userName}</span>
                    <div className="flex items-center gap-1 text-yellow-500">
                      {Array.from({ length: rev.rating }).map((_, i) => (
                        <Star key={i} className="w-4 h-4 fill-yellow-500" />
                      ))}
                    </div>
                  </div>
                  <p className="text-gray-600 dark:text-gray-300 text-sm break-words">{rev.comment}</p>
                  <span className="text-xs text-gray-400 mt-2 block">
                    {new Date(rev.createdAt).toLocaleDateString(ar ? "ar-EG" : "en-GB")}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {relatedProducts.length > 0 && (
        <div className="mt-16 pt-8 border-t border-gray-200 dark:border-gray-700/60">
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-6 flex items-center gap-2">
            <span className="w-2.5 h-7 bg-yellow-300 rounded-full inline-block"></span>
            {ar ? "منتجات قد تعجبك" : "Related Products"}
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {relatedProducts.map((prod) => (
              <ProductCard key={prod.id} product={prod} addToCart={addToCart} lang={lang} />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
