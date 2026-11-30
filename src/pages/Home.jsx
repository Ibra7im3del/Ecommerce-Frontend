import React, { useState, useEffect, useRef } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Search, ArrowRight, ArrowLeft } from "lucide-react";
import API from "../services/api";
import ProductCard from "../components/ProductCard";
import { categoryLabel } from "../utils/categories";
import heroShopping from "../assets/hero-shopping.png";
import heroFashion from "../assets/hero-fashion.png";
import heroTech from "../assets/hero-tech.png";

export default function Home({ lang = "ar", setSearchTerm }) {
  const navigate = useNavigate();
  const ar = lang === "ar";
  const Arrow = ar ? ArrowLeft : ArrowRight;

  const [categories, setCategories] = useState([]);
  const [latest, setLatest] = useState([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("All");
  const [activeSlide, setActiveSlide] = useState(0);

  const swipeStartX = useRef(null);

  const heroSlides = [
    {
      image: heroShopping,
      alt: "Shopping cart with shopping bags",
      position: "center center",
    },
    {
      image: heroFashion,
      alt: "Fashion shopping collection",
      position: "center center",
    },
    {
      image: heroTech,
      alt: "Technology and electronics collection",
      position: "center center",
    },
  ];

  // التحريك التلقائي كل 8 ثواني
  useEffect(() => {
    const timer = window.setInterval(() => {
      setActiveSlide((current) => (current + 1) % heroSlides.length);
    }, 8000);

    return () => window.clearInterval(timer);
  }, []);

  // بداية السحب اليدوي
  const handlePointerDown = (e) => {
    if (e.target.closest("button, input, select, a")) return;

    swipeStartX.current = e.clientX;
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  // تغيير الصورة بالسحب
  const handlePointerUp = (e) => {
    if (swipeStartX.current === null) return;

    const difference = e.clientX - swipeStartX.current;
    swipeStartX.current = null;

    if (Math.abs(difference) < 50) return;

    if (difference < 0) {
      // سحب لليسار: الصورة التالية
      setActiveSlide((current) => (current + 1) % heroSlides.length);
    } else {
      // سحب لليمين: الصورة السابقة
      setActiveSlide(
        (current) => (current - 1 + heroSlides.length) % heroSlides.length
      );
    }
  };

  const handlePointerCancel = () => {
    swipeStartX.current = null;
  };

  // جلب بيانات الصفحة الرئيسية
  useEffect(() => {
    let cancelled = false;

    Promise.all([
      API.get("/products/category-summary"),
      API.get("/products/search", {
        params: { sort: "newest", pageSize: 8 },
      }),
    ])
      .then(([cats, latestRes]) => {
        if (cancelled) return;

        setCategories(cats.data);
        setLatest(latestRes.data.items);
      })
      .catch((err) => console.error("Error fetching home data:", err))
      .finally(() => !cancelled && setLoading(false));

    return () => {
      cancelled = true;
    };
  }, []);

  // البحث عن المنتجات
  const handleSearch = (e) => {
    e.preventDefault();

    if (setSearchTerm) {
      setSearchTerm(query.trim());
    }

    navigate(
      category === "All"
        ? "/products"
        : `/products?category=${encodeURIComponent(category)}`
    );
  };

  return (
    <div className="estore-home space-y-14 pb-12">
      {/* Hero Slider */}
      <section
        onPointerDown={handlePointerDown}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerCancel}
        className="estore-hero relative isolate flex min-h-[390px] items-center overflow-hidden rounded-[2rem] cursor-grab active:cursor-grabbing touch-pan-y select-none md:min-h-[430px]"
      >
        {/* صور السلايدر */}
        {heroSlides.map((slide, index) => (
          <img
            key={slide.image}
            src={slide.image}
            alt={slide.alt}
            aria-hidden={index !== activeSlide}
            fetchPriority={index === 0 ? "high" : "auto"}
            draggable={false}
            className={`absolute inset-0 -z-20 h-full w-full object-cover transition-opacity duration-700 ${
              index === activeSlide ? "opacity-100" : "opacity-0"
            } ${ar ? "-scale-x-100" : ""}`}
            style={{
              objectPosition: slide.position,
            }}
          />
        ))}

        {/* طبقة تحسين وضوح الكتابة */}
        <div
          className="pointer-events-none absolute inset-0 -z-10"
          style={{
            background: ar
              ? "linear-gradient(270deg, rgba(244,238,231,0.88) 0%, rgba(244,238,231,0.70) 32%, rgba(244,238,231,0.30) 56%, rgba(244,238,231,0.06) 82%, transparent 100%)"
              : "linear-gradient(90deg, rgba(244,238,231,0.88) 0%, rgba(244,238,231,0.70) 32%, rgba(244,238,231,0.30) 56%, rgba(244,238,231,0.06) 82%, transparent 100%)",
          }}
        />

        {/* محتوى الصفحة الرئيسية */}
        <div
          className={`w-full max-w-4xl px-7 py-12 sm:px-10 md:px-14 ${
            ar ? "text-right" : "text-left"
          }`}
        >
          {/* الكلمة الصغيرة والخط */}
          <div
            dir="ltr"
            className={`mb-4 flex w-fit items-center gap-4 text-xs font-bold tracking-[0.24em] text-slate-700 ${
              ar ? "ml-auto" : "mr-auto"
            }`}
          >
            {ar ? (
              <>
                {/* الشرطة على الشمال */}
                <span className="h-px w-24 bg-slate-400/70" />
                <span dir="rtl">تسوّق بذكاء</span>
              </>
            ) : (
              <>
                <span>SHOP SMARTER</span>
                <span className="h-px w-24 bg-slate-400/70" />
              </>
            )}
          </div>

          {/* العنوان الرئيسي */}
          <h1
            className={`max-w-4xl leading-[1.08] text-slate-950 sm:text-5xl lg:text-[3.8rem] ${
              ar ? "text-[2.65rem]" : "text-[2.25rem]"
            }`}
          >
            {ar ? (
              <>
                كل اللي تحتاجه،
                <br />
                <em className="estore-display font-medium">
                  في عربية واحدة
                </em>
              </>
            ) : (
              <>
                <span className="block font-extrabold tracking-[-0.045em] sm:whitespace-nowrap">
                  Everything you need,
                </span>

                <em className="estore-display block font-medium tracking-[-0.035em]">
                  in one cart
                </em>
              </>
            )}
          </h1>

          {/* الوصف */}
          <p className="mt-5 max-w-xl text-sm leading-relaxed text-slate-600 sm:text-base md:text-lg">
            {ar
              ? "دوّر على اللي عايزه واطلب في دقايق، والدفع عند الاستلام."
              : "Search what you want and order in minutes. Pay on delivery."}
          </p>

          {/* نموذج البحث */}
          <form
            onSubmit={handleSearch}
            className="estore-search mt-7 flex max-w-3xl flex-col gap-2 rounded-2xl bg-white/95 p-2 shadow-[0_12px_35px_rgba(32,27,22,0.12)] sm:flex-row sm:items-center sm:rounded-full"
          >
            <label className="flex min-w-0 flex-1 items-center gap-3 rounded-full bg-[#f5f4f2] px-4 py-3">
              <Search className="h-5 w-5 shrink-0 text-slate-700" />

              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={ar ? "اسم المنتج..." : "Product name..."}
                className="w-full bg-transparent text-sm text-slate-900 outline-none placeholder:text-slate-500"
              />
            </label>

            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="rounded-full bg-[#f5f4f2] px-4 py-3 text-sm text-slate-800 outline-none sm:w-48"
              aria-label={ar ? "التصنيف" : "Category"}
            >
              <option value="All">
                {ar ? "كل التصنيفات" : "All categories"}
              </option>

              {categories.map((c) => (
                <option key={c.name} value={c.name}>
                  {categoryLabel(c.name, lang)}
                </option>
              ))}
            </select>

            <button
              type="submit"
              className="inline-flex shrink-0 items-center justify-center gap-3 rounded-full bg-slate-950 px-7 py-3.5 text-sm font-bold text-white transition hover:bg-slate-700"
            >
              <span>{ar ? "ابحث" : "Search"}</span>
              <Arrow className="h-4 w-4" />
            </button>
          </form>
        </div>

        {/* نقاط التحكم اليدوي */}
        <div
          className={`absolute bottom-5 z-10 flex items-center gap-2 ${
            ar ? "right-7" : "left-7"
          }`}
        >
          {heroSlides.map((slide, index) => (
            <button
              key={slide.image}
              type="button"
              onClick={() => setActiveSlide(index)}
              aria-label={
                ar ? `الصورة ${index + 1}` : `Go to slide ${index + 1}`
              }
              aria-current={activeSlide === index ? "true" : undefined}
              className={`h-2 rounded-full transition-all duration-300 ${
                activeSlide === index
                  ? "w-5 bg-slate-950"
                  : "w-3 border border-slate-500/70 bg-white/40 hover:bg-white/80"
              }`}
            />
          ))}
        </div>
      </section>

      {/* Shop by Category */}
      {(loading || categories.length > 0) && (
        <section>
          <div className="mb-6 flex items-end justify-between gap-4">
            <h2 className="estore-section-title text-3xl text-slate-950 sm:text-4xl dark:text-white">
              {ar ? "تسوّق حسب التصنيف" : "Shop by category"}
            </h2>

            <Link
              to="/products"
              className="inline-flex shrink-0 items-center gap-2 text-sm font-semibold text-slate-700 transition hover:text-slate-950 dark:text-slate-300 dark:hover:text-white"
            >
              {ar ? "عرض الكل" : "View all"}
              <Arrow className="h-4 w-4" />
            </Link>
          </div>

          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6 lg:gap-4">
            {loading
              ? Array.from({ length: 6 }).map((_, i) => (
                  <div
                    key={i}
                    className="aspect-[1.2/1] animate-pulse rounded-2xl bg-stone-200 dark:bg-slate-800"
                  />
                ))
              : categories.slice(0, 6).map((c) => (
                  <Link
                    key={c.name}
                    to={`/products?category=${encodeURIComponent(c.name)}`}
                    className="estore-category group relative aspect-[1.2/1] overflow-hidden rounded-2xl bg-stone-200 shadow-sm"
                  >
                    {c.image && (
                      <img
                        src={c.image}
                        alt={categoryLabel(c.name, lang)}
                        loading="lazy"
                        className="absolute inset-0 h-full w-full object-cover transition duration-700 group-hover:scale-110"
                      />
                    )}

                    <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/5 to-transparent" />

                    <div
                      className={`absolute inset-x-0 bottom-0 flex items-center justify-between gap-2 p-3 text-white ${
                        ar ? "flex-row-reverse" : ""
                      }`}
                    >
                      <span className="text-sm font-bold sm:text-base">
                        {categoryLabel(c.name, lang)}
                      </span>

                      <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full border border-white/70 transition group-hover:bg-white group-hover:text-slate-950">
                        <Arrow className="h-4 w-4" />
                      </span>
                    </div>
                  </Link>
                ))}
          </div>
        </section>
      )}

      {/* Latest Products */}
      <section>
        <div className="mb-6 flex items-end justify-between gap-4">
          <h2 className="estore-section-title text-3xl text-slate-950 sm:text-4xl dark:text-white">
            {ar ? "أحدث المنتجات" : "Latest products"}
          </h2>

          <Link
            to="/products"
            className="inline-flex shrink-0 items-center gap-2 text-sm font-semibold text-slate-700 transition hover:text-slate-950 dark:text-slate-300 dark:hover:text-white"
          >
            {ar ? "عرض الكل" : "View all"}
            <Arrow className="h-4 w-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
          {loading
            ? Array.from({ length: 4 }).map((_, i) => (
                <div
                  key={i}
                  className="h-80 animate-pulse rounded-2xl bg-stone-200 dark:bg-slate-800"
                />
              ))
            : latest.map((product) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  lang={lang}
                />
              ))}
        </div>
      </section>
    </div>
  );
}