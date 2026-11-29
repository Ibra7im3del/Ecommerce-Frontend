import React, { useState } from "react";
import { Link } from "react-router-dom";
import { Mail, Loader2, CheckCircle2 } from "lucide-react";
import API, { getApiError } from "../services/api";

export default function ForgotPassword({ lang = "ar" }) {
  const ar = lang === "ar";
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState("");

  const submit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    try {
      await API.post("/auth/forgot-password", { email: email.trim() });
      setSent(true);
    } catch (err) {
      setError(
        getApiError(
          err,
          ar
            ? "حصل خطأ، حاول مرة أخرى."
            : "Something went wrong, please try again.",
        ),
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      dir={ar ? "rtl" : "ltr"}
      className="min-h-[70vh] flex items-center justify-center px-4 py-12"
    >
      <div className="w-full max-w-md bg-white dark:bg-slate-800/90 border border-gray-100 dark:border-slate-700/70 rounded-3xl shadow-2xl p-8 sm:p-10">
        {sent ? (
          <div className="text-center">
            <CheckCircle2 className="w-14 h-14 mx-auto mb-4 text-green-500" />
            <h1 className="text-xl font-extrabold text-gray-900 dark:text-white">
              {ar ? "راجع إيميلك" : "Check your email"}
            </h1>
            <p className="mt-3 text-sm text-gray-600 dark:text-gray-300">
              {ar
                ? "لو الإيميل ده مسجل عندنا هيوصلك رابط لإعادة تعيين كلمة المرور خلال دقايق. لو ما لقيتوش شوف فولدر Spam."
                : "If this email is registered, you'll get a reset link within a few minutes. Check your Spam folder too."}
            </p>
            <Link
              to="/login"
              className="mt-6 inline-block bg-yellow-300 hover:bg-yellow-400 text-slate-900 font-bold px-6 py-3 rounded-full transition-colors"
            >
              {ar ? "الرجوع لتسجيل الدخول" : "Back to sign in"}
            </Link>
          </div>
        ) : (
          <>
            <h1 className="text-2xl font-extrabold text-gray-900 dark:text-white text-center">
              {ar ? "نسيت كلمة المرور؟" : "Forgot your password?"}
            </h1>
            <p className="mt-2 mb-6 text-sm text-gray-500 dark:text-gray-400 text-center">
              {ar
                ? "اكتب إيميلك وهنبعتلك رابط لإعادة التعيين."
                : "Enter your email and we'll send you a reset link."}
            </p>

            {error && (
              <div className="mb-4 p-3 text-sm bg-red-500/10 border border-red-500/20 text-red-600 dark:text-red-400 rounded-2xl text-center">
                {error}
              </div>
            )}

            <form onSubmit={submit} className="space-y-5">
              <div className="relative flex items-center">
                <div className="absolute inset-y-0 start-0 flex items-center ps-4 pointer-events-none text-gray-400">
                  <Mail className="w-5 h-5" />
                </div>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  placeholder="name@example.com"
                  className="w-full ps-11 pe-4 py-3 bg-gray-50 dark:bg-slate-900/70 border border-gray-200 dark:border-slate-700 text-gray-900 dark:text-white text-sm rounded-2xl focus:ring-2 focus:ring-yellow-400/30 focus:border-yellow-400 focus:outline-none"
                />
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full py-3.5 bg-yellow-300 hover:bg-yellow-400 text-slate-900 font-bold text-sm rounded-full flex items-center justify-center gap-2 disabled:opacity-60 transition-colors"
              >
                {loading ? (
                  <Loader2 className="w-5 h-5 animate-spin" />
                ) : (
                  <span>{ar ? "إرسال الرابط" : "Send reset link"}</span>
                )}
              </button>
            </form>

            <p className="mt-6 text-center text-sm">
              <Link
                to="/login"
                className="font-bold text-yellow-700 dark:text-yellow-300 hover:underline"
              >
                {ar ? "الرجوع لتسجيل الدخول" : "Back to sign in"}
              </Link>
            </p>
          </>
        )}
      </div>
    </div>
  );
}
