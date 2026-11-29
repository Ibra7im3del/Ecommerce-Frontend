import React, { useState, useEffect, useRef } from "react";
import { useSearchParams } from "react-router-dom";
import { Loader2 } from "lucide-react";
import API from "../services/api";
import ProductCard from "../components/ProductCard";
import { categoryMeta, categoryLabel, AllIcon } from "../utils/categories";

const PAGE_SIZE = 16;

// أرقام الصفحات مع نقط (...) لما تكتر: 1 ... 4 5 6 ... 12
const pageList = (current, total) => {
  const pages = new Set([1, total, current - 1, current, current + 1]);
  const sorted = [...pages].filter((p) => p >= 1 && p <= total).sort((a, b) => a - b);
  const result = [];
  sorted.forEach((p, i) => {
    if (i > 0 && p - sorted[i - 1] > 1) result.push("gap-" + p);
    result.push(p);
  });
  return result;
};

export default function Products({ searchTerm = "", lang = "ar" }) {
  const ar = lang === "ar";
  const [searchParams, setSearchParams] = useSearchParams();
  const category = searchParams.get("category") || "All";
  const page = Math.max(parseInt(searchParams.get("page") || "1", 10) || 1, 1);

  const [categories, setCategories] = useState([]);
  const [data, setData] = useState({ items: [], total: 0, totalPages: 0 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [debouncedTerm, setDebouncedTerm] = useState(searchTerm);
  const firstTerm = useRef(true);

  const updateParams = (changes) => {
    const next = new URLSearchParams(searchParams);
    Object.entries(changes).forEach(([k, v]) => {
      if (v === null || v === "All" || v === 1) next.delete(k);
      else next.set(k, String(v));
    });
    setSearchParams(next, { replace: true });
  };

  // التصنيفات (مرة واحدة)
  useEffect(() => {
    API.get("/products/category-summary")
      .then((res) => setCategories(res.data))
      .catch((err) => console.error("Error fetching categories:", err));
  }, []);

  // تأخير بسيط للبحث عشان مبنبعتش طلب مع كل حرف
  useEffect(() => {
    const id = setTimeout(() => setDebouncedTerm(searchTerm.trim()), 350);
    return () => clearTimeout(id);
  }, [searchTerm]);

  // لما البحث يتغير نرجع للصفحة الأولى
  useEffect(() => {
    if (firstTerm.current) {
      firstTerm.current = false;
      return;
    }
    if (page !== 1) updateParams({ page: 1 });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [debouncedTerm]);

  // جلب المنتجات من السيرفر
  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    API.get("/products/search", {
      params: {
        search: debouncedTerm || undefined,
        category: category === "All" ? undefined : category,
        page,
        pageSize: PAGE_SIZE,
      },
    })
      .then((res) => {
        if (cancelled) return;
        setData(res.data);
        setError(null);
      })
      .catch((err) => {
        console.error("Error fetching products:", err);
        if (!cancelled)
          setError(ar ? "فشل في جلب المنتجات، حاول مرة أخرى لاحقاً." : "Failed to fetch products.");
      })
      .finally(() => !cancelled && setLoading(false));
    return () => {
      cancelled = true;
    };
  }, [debouncedTerm, category, page, ar]);

  // لما الصفحة تتغير نطلع لفوق
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, [page]);

  const chips = [
    { id: "All", icon: AllIcon },
    ...categories.map((c) => ({ id: c.name, icon: categoryMeta(c.name).icon })),
  ];

  const pageBtn = "w-10 h-10 rounded-full font-bold transition-colors";
  const navBtn =
    "px-5 py-2 rounded-full bg-slate-800 text-white disabled:opacity-50 disabled:cursor-not-allowed hover:bg-slate-700 transition-colors";

  return (
    <div className="container mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold mb-8 text-center text-gray-800 dark:text-white">
        {ar ? "منتجاتنا" : "Our Products"}
      </h1>

      <div className="flex flex-wrap justify-center gap-3 mb-8">
        {chips.map((cat) => {
          const Icon = cat.icon;
          const isActive = category === cat.id;
          return (
            <button
              key={cat.id}
              onClick={() => updateParams({ category: cat.id, page: 1 })}
              className={`flex items-center gap-2 px-5 py-2.5 rounded-full text-sm font-medium transition-all ${
                isActive
                  ? "bg-yellow-300 text-slate-900 border border-yellow-400 shadow-md"
                  : "bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-300 border border-gray-200 dark:border-gray-700 hover:bg-gray-100 dark:hover:bg-gray-700"
              }`}
            >
              <Icon className="w-4 h-4" />
              {cat.id === "All" ? (ar ? "الكل" : "All") : categoryLabel(cat.id, lang)}
            </button>
          );
        })}
      </div>

      {error ? (
        <div className="text-center py-10 text-red-500 font-semibold">{error}</div>
      ) : loading && data.items.length === 0 ? (
        <div className="flex justify-center items-center min-h-[40vh]">
          <Loader2 className="w-10 h-10 animate-spin text-yellow-500" />
        </div>
      ) : data.items.length === 0 ? (
        <p className="text-center text-gray-500 dark:text-gray-400 py-12">
          {ar ? "لا توجد منتجات مطابقة حالياً" : "No matching products found"}
        </p>
      ) : (
        <>
          <p className="text-sm text-gray-500 dark:text-gray-400 mb-4">
            {ar ? `${data.total} منتج` : `${data.total} products`}
          </p>

          <div
            className={`grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6 transition-opacity ${
              loading ? "opacity-50" : ""
            }`}
          >
            {data.items.map((product) => (
              <ProductCard key={product.id} product={product} lang={lang} />
            ))}
          </div>

          {data.totalPages > 1 && (
            <div className="flex flex-wrap justify-center items-center gap-2 mt-10 py-4">
              <button onClick={() => updateParams({ page: page - 1 })} disabled={page === 1} className={navBtn}>
                {ar ? "السابق" : "Previous"}
              </button>

              {pageList(page, data.totalPages).map((p) =>
                typeof p === "string" ? (
                  <span key={p} className="px-1 text-gray-400">…</span>
                ) : (
                  <button
                    key={p}
                    onClick={() => updateParams({ page: p })}
                    className={`${pageBtn} ${
                      page === p
                        ? "bg-yellow-300 text-slate-900"
                        : "bg-slate-800 text-gray-300 hover:bg-slate-700"
                    }`}
                  >
                    {p}
                  </button>
                )
              )}

              <button
                onClick={() => updateParams({ page: page + 1 })}
                disabled={page === data.totalPages}
                className={navBtn}
              >
                {ar ? "التالي" : "Next"}
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
}