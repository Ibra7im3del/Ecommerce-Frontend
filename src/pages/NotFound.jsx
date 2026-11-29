import React from "react";
import { Link } from "react-router-dom";

export default function NotFound({ lang = "ar" }) {
  return (
    <div className="container mx-auto px-4 py-20 text-center">
      <h1 className="text-7xl font-extrabold text-yellow-700 mb-4">404</h1>
      <p className="text-xl text-gray-700 dark:text-gray-300 mb-8">
        {lang === "ar" ? "الصفحة غير موجودة" : "Page not found"}
      </p>
      <Link
        to="/"
        className="inline-block bg-yellow-300 hover:bg-yellow-400 text-slate-900 font-semibold px-6 py-3 rounded-full transition-colors"
      >
        {lang === "ar" ? "الرجوع إلى الصفحة الرئيسية" : "Back to Home"}
      </Link>
    </div>
  );
}
