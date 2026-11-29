import React, { useState, useEffect } from "react";
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import Navbar from "./components/Navbar";
import Footer from "./components/Footer";
import ProtectedRoute from "./components/ProtectedRoute";
import Home from "./pages/Home";
import Products from "./pages/Products";
import ProductDetails from "./pages/ProductDetails";
import Cart from "./pages/Cart";
import Checkout from "./pages/Checkout";
import MyOrders from "./pages/MyOrders";
import Wishlist from "./pages/Wishlist";
import Login from "./pages/Login";
import Register from "./pages/Register";
import NotFound from "./pages/NotFound";
import PaymentResult from "./pages/PaymentResult";
import { ToastProvider } from "./context/ToastContext";
import OrderSuccess from "./pages/OrderSuccess";
import Admin from "./pages/Admin";
import AdminRoute from "./components/AdminRoute";
import ForgotPassword from "./pages/ForgotPassword";
import ResetPassword from "./pages/ResetPassword";

export default function App() {
  const [searchTerm, setSearchTerm] = useState("");
  const [theme, setTheme] = useState(localStorage.getItem("theme") || "light");
  const [lang, setLang] = useState(localStorage.getItem("lang") || "ar");

  const toggleTheme = () => {
    const newTheme = theme === "light" ? "dark" : "light";
    setTheme(newTheme);
    localStorage.setItem("theme", newTheme);
  };

  const toggleLang = () => {
    const newLang = lang === "ar" ? "en" : "ar";
    setLang(newLang);
    localStorage.setItem("lang", newLang);
  };

  useEffect(() => {
    document.documentElement.dir = lang === "ar" ? "rtl" : "ltr";
    document.documentElement.lang = lang;

    if (theme === "dark") {
      document.documentElement.classList.add("dark");
    } else {
      document.documentElement.classList.remove("dark");
    }
  }, [theme, lang]);

  return (
    <div
      className={`min-h-screen flex flex-col transition-colors duration-300 ${
        theme === "dark"
          ? "bg-slate-950 text-white"
          : "bg-[#f7f6f3] text-slate-900"
      }`}
    >
      <Router>
        <ToastProvider>
          <Navbar
            theme={theme}
            toggleTheme={toggleTheme}
            lang={lang}
            toggleLang={toggleLang}
            searchTerm={searchTerm}
            setSearchTerm={setSearchTerm}
          />

          <main className="mx-auto w-full max-w-[1600px] flex-1 px-4 py-6 sm:px-6 lg:px-8">
            <Routes>
              <Route
                path="/"
                element={<Home lang={lang} setSearchTerm={setSearchTerm} />}
              />
              <Route
                path="/products"
                element={<Products searchTerm={searchTerm} lang={lang} />}
              />
              <Route
                path="/products/:id"
                element={<ProductDetails lang={lang} />}
              />
              <Route path="/cart" element={<Cart lang={lang} />} />
              <Route
                path="/checkout"
                element={
                  <ProtectedRoute>
                    <Checkout lang={lang} />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/my-orders"
                element={
                  <ProtectedRoute>
                    <MyOrders lang={lang} />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/admin"
                element={
                  <AdminRoute>
                    <Admin lang={lang} />
                  </AdminRoute>
                }
              />
              <Route
                path="/order-success"
                element={
                  <ProtectedRoute>
                    <OrderSuccess lang={lang} />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/payment/result"
                element={
                  <ProtectedRoute>
                    <PaymentResult lang={lang} />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/wishlist"
                element={
                  <ProtectedRoute>
                    <Wishlist lang={lang} />
                  </ProtectedRoute>
                }
              />
              <Route path="/login" element={<Login lang={lang} />} />
              <Route path="/register" element={<Register lang={lang} />} />
              <Route
                path="/forgot-password"
                element={<ForgotPassword lang={lang} />}
              />
              <Route
                path="/reset-password"
                element={<ResetPassword lang={lang} />}
              />
              <Route path="*" element={<NotFound lang={lang} />} />
            </Routes>
          </main>
          <Footer lang={lang} />
        </ToastProvider>
      </Router>
    </div>
  );
}
