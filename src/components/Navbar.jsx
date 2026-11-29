
import React, { useContext, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import {
  ShoppingCart,
  User,
  UserRound,
  Search,
  Globe,
  Sun,
  Moon,
  Heart,
  Menu,
  X,
} from "lucide-react";
import { CartContext } from "../context/CartContext";
import { AuthContext } from "../context/AuthContext";

const navItem =
  "relative inline-flex items-center gap-1.5 whitespace-nowrap px-2.5 py-2 text-sm font-medium text-slate-700 transition hover:text-slate-950 dark:text-slate-200 dark:hover:text-white";

export default function Navbar({
  theme,
  toggleTheme,
  lang,
  toggleLang,
  searchTerm,
  setSearchTerm,
}) {
  const { cartItems } = useContext(CartContext);
  const { user, logout, isAdmin } = useContext(AuthContext);

  const navigate = useNavigate();
  const location = useLocation();

  const [menuOpen, setMenuOpen] = useState(false);

  const isActive = (path) =>
    path === "/"
      ? location.pathname === "/"
      : location.pathname === path ||
        location.pathname.startsWith(`${path}/`);

  // الخط الأسود تحت الصفحة الحالية
  const navLinkClass = (path) =>
    `${navItem}
    after:absolute after:bottom-0 after:left-2 after:right-2
    after:h-[2px] after:rounded-full after:bg-black
    after:transition-transform after:duration-200 after:content-['']
    dark:after:bg-white
    ${
      isActive(path)
        ? "text-slate-950 after:scale-x-100 dark:text-white"
        : "after:scale-x-0"
    }`;

  const handleSearchChange = (e) => {
    setSearchTerm(e.target.value);

    if (location.pathname !== "/products") {
      navigate("/products");
    }
  };

  const handleLogout = () => {
    logout();
    setMenuOpen(false);
    navigate("/");
  };

  const totalItemsCount = cartItems.reduce(
    (sum, item) => sum + item.quantity,
    0
  );

  const t = {
    home: lang === "ar" ? "الرئيسية" : "Home",
    products: lang === "ar" ? "المنتجات" : "Products",
    search:
      lang === "ar" ? "ابحث عن منتج..." : "Search for a product...",
    wishlist: lang === "ar" ? "المفضلة" : "Wishlist",
    orders: lang === "ar" ? "طلباتي" : "My Orders",
    login: lang === "ar" ? "دخول" : "Login",
    logout: lang === "ar" ? "خروج" : "Logout",
    user: lang === "ar" ? "مستخدم" : "User",
    cart: lang === "ar" ? "السلة" : "Cart",
  };

  const searchInput = (
    <div className="flex w-full items-center rounded-full border border-stone-200 bg-white/90 px-3 py-2 transition focus-within:border-slate-500 dark:border-slate-700 dark:bg-slate-900">
      <Search className="mx-2 h-4 w-4 shrink-0 text-slate-500" />

      <input
        type="text"
        value={searchTerm}
        onChange={handleSearchChange}
        placeholder={t.search}
        className="w-full bg-transparent text-sm text-slate-900 outline-none placeholder:text-slate-400 dark:text-white"
      />
    </div>
  );

  return (
    <nav className="sticky top-0 z-50 w-full border-b border-stone-200/80 bg-[#fbfaf8]/95 text-slate-950 shadow-[0_3px_14px_rgba(20,20,20,0.035)] backdrop-blur-xl dark:border-slate-800 dark:bg-slate-950/95 dark:text-white">

      <div className="mx-auto flex max-w-[1600px] items-center justify-between gap-3 px-4 py-2 sm:px-6 lg:px-8">

        <div className="flex items-center gap-5 xl:gap-8">

          <Link
            to="/"
            className="whitespace-nowrap text-2xl font-extrabold tracking-tight text-slate-950 transition hover:opacity-70 dark:text-white"
          >
            E-Store
          </Link>

          <div className="hidden items-center gap-2 md:flex">
            <Link to="/" className={navLinkClass("/")}>
              {t.home}
            </Link>

            <Link
              to="/products"
              className={navLinkClass("/products")}
            >
              {t.products}
            </Link>
          </div>

        </div>

        <div className="hidden w-56 lg:block xl:w-72">
          {searchInput}
        </div>

        <div className="flex items-center gap-0.5 sm:gap-1">

          <button
            onClick={toggleTheme}
            className={`${navItem} px-2`}
            title="Toggle Theme"
            aria-label="Toggle Theme"
          >
            {theme === "dark" ? (
              <Sun className="h-5 w-5" />
            ) : (
              <Moon className="h-5 w-5" />
            )}
          </button>

          <button
            onClick={toggleLang}
            className={navItem}
            title="Change Language"
          >
            <Globe className="h-5 w-5" />

            <span className="text-xs font-bold">
              {lang === "ar" ? "EN" : "عربي"}
            </span>
          </button>

          <Link
            to="/cart"
            className={`${navLinkClass("/cart")} relative px-2`}
            title={t.cart}
            aria-label={t.cart}
          >
            <ShoppingCart className="h-5 w-5" />

            {totalItemsCount > 0 && (
              <span className="absolute -end-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-slate-950 px-1 text-[10px] font-bold text-white dark:bg-white dark:text-slate-950">
                {totalItemsCount}
              </span>
            )}
          </Link>

          {user && (
            <>
              <Link
                to="/wishlist"
                className={`${navLinkClass("/wishlist")} max-xl:hidden`}
              >
                <Heart className="h-4 w-4" />
                <span>{t.wishlist}</span>
              </Link>

              <Link
                to="/my-orders"
                className={`${navLinkClass("/my-orders")} max-xl:hidden`}
              >
                <UserRound className="h-4 w-4" />
                <span>{t.orders}</span>
              </Link>

              {isAdmin && (
                <Link
                  to="/admin"
                  className={`${navLinkClass("/admin")} max-xl:hidden`}
                >
                  {lang === "ar" ? "لوحة التحكم" : "Admin"}
                </Link>
              )}
            </>
          )}

          <div className="ms-1 hidden md:block">
            {user ? (
              <div className="flex items-center gap-2">

                <span className="max-w-24 truncate text-sm font-bold">
                  {user.name || t.user}
                </span>

                <button
                  onClick={handleLogout}
                  className="rounded-full bg-stone-100 px-3.5 py-2 text-xs font-bold text-slate-800 transition hover:bg-slate-950 hover:text-white dark:bg-slate-800 dark:text-white"
                >
                  {t.logout}
                </button>

              </div>
            ) : (
              <Link
                to="/login"
                className={`${navLinkClass("/login")} inline-flex items-center gap-1.5`}
              >
                <User className="h-4 w-4" />
                <span>{t.login}</span>
              </Link>
            )}
          </div>

          <button
            onClick={() => setMenuOpen((o) => !o)}
            className={`${navItem} px-2 md:hidden`}
            aria-label="Menu"
          >
            {menuOpen ? (
              <X className="h-6 w-6" />
            ) : (
              <Menu className="h-6 w-6" />
            )}
          </button>

        </div>
      </div>

      {menuOpen && (
        <div className="space-y-4 border-t border-stone-200 px-4 py-4 dark:border-slate-800 md:hidden">

          {searchInput}

          <div
            className="flex flex-col gap-1"
            onClick={() => setMenuOpen(false)}
          >
            <Link to="/" className={navLinkClass("/")}>
              {t.home}
            </Link>

            <Link
              to="/products"
              className={navLinkClass("/products")}
            >
              {t.products}
            </Link>

            {user && (
              <>
                <Link
                  to="/wishlist"
                  className={navLinkClass("/wishlist")}
                >
                  <Heart className="h-4 w-4" />
                  {t.wishlist}
                </Link>

                <Link
                  to="/my-orders"
                  className={navLinkClass("/my-orders")}
                >
                  <UserRound className="h-4 w-4" />
                  {t.orders}
                </Link>

                {isAdmin && (
                  <Link
                    to="/admin"
                    className={navLinkClass("/admin")}
                  >
                    {lang === "ar" ? "لوحة التحكم" : "Admin"}
                  </Link>
                )}
              </>
            )}

            <Link
              to="/cart"
              className={navLinkClass("/cart")}
            >
              <ShoppingCart className="h-4 w-4" />
              {t.cart}
            </Link>
          </div>

          {user ? (
            <div className="flex items-center justify-between">

              <span className="text-sm font-bold">
                {user.name || t.user}
              </span>

              <button
                onClick={handleLogout}
                className="rounded-full bg-stone-100 px-4 py-2 text-sm font-semibold text-slate-800 dark:bg-slate-800 dark:text-white"
              >
                {t.logout}
              </button>

            </div>
          ) : (
            <Link
              to="/login"
              onClick={() => setMenuOpen(false)}
              className={`${navLinkClass("/login")} inline-flex items-center gap-2`}
            >
              <User className="h-4 w-4" />
              {t.login}
            </Link>
          )}

        </div>
      )}

    </nav>
  );
}
