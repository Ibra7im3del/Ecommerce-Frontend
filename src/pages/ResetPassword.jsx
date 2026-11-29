import React, { useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { Lock, Loader2, CheckCircle2 } from "lucide-react";
import API, { getApiError } from "../services/api";

export default function ResetPassword({ lang = "ar" }) {
  const ar = lang === "ar";
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const email = params.get("email");
  const token = params.get("token");

  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [loading, setLoading] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState("");

  const submit = async (e) => {
    e.preventDefault();

    if (
      password.length < 8 ||
      !/[a-z]/.test(password) ||
      !/\d/.test(password)
    ) {
      setError(
        ar
          ? "كلمة المرور ضعيفة: لازم 8 حروف على الأقل وفيها حرف صغير ورقم."
          : "Weak password: use at least 8 characters with a lowercase letter and a digit.",
      );
      return;
    }
    if (password !== confirm) {
      setError(ar ? "كلمتا المرور غير متطابقتين." : "Passwords do not match.");
      return;
    }

    setLoading(true);
    setError("");
    try {
      await API.post("/auth/reset-password", {
        email,
        token,
        newPassword: password,
      });
      setDone(true);
      setTimeout(() => navigate("/login"), 2500);
    } catch (err) {
      setError(
        getApiError(
          err,
          ar
            ? "الرابط غير صالح أو انتهت صلاحيته."
            : "The link is invalid or has expired.",
        ),
      );
    } finally {
      setLoading(false);
    }
  };

  const inputClass =
    "w-full ps-11 pe-4 py-3 bg-gray-50 dark:bg-slate-900/70 border border-gray-200 dark:border-slate-700 text-gray-900 dark:text-white text-sm rounded-2xl focus:ring-2 focus:ring-yellow-400/30 focus:border-yellow-400 focus:outline-none";

  const field = (value, setValue, placeholder) => (
    <div className="relative flex items-center">
      <div className="absolute inset-y-0 start-0 flex items-center ps-4 pointer-events-none text-gray-400">
        <Lock className="w-5 h-5" />
      </div>
      <input
        type="password"
        value={value}
        onChange={(e) => setValue(e.target.value)}
        required
        placeholder={placeholder}
        className={inputClass}
      />
    </div>
  );

  return (
    <div
      dir={ar ? "rtl" : "ltr"}
      className="min-h-[70vh] flex items-center justify-center px-4 py-12"
    >
      <div className="w-full max-w-md bg-white dark:bg-slate-800/90 border border-gray-100 dark:border-slate-700/70 rounded-3xl shadow-2xl p-8 sm:p-10">
        {!email || !token ? (
          <div className="text-center">
            <p className="text-gray-600 dark:text-gray-300 mb-6">
              {ar
                ? "الرابط غير صالح. اطلب رابط جديد."
                : "This link is invalid. Please request a new one."}
            </p>
            <Link
              to="/forgot-password"
              className="inline-block bg-yellow-300 hover:bg-yellow-400 text-slate-900 font-bold px-6 py-3 rounded-full transition-colors"
            >
              {ar ? "طلب رابط جديد" : "Request a new link"}
            </Link>
          </div>
        ) : done ? (
          <div className="text-center">
            <CheckCircle2 className="w-14 h-14 mx-auto mb-4 text-green-500" />
            <h1 className="text-xl font-extrabold text-gray-900 dark:text-white">
              {ar ? "تم تغيير كلمة المرور" : "Password updated"}
            </h1>
            <p className="mt-2 text-sm text-gray-600 dark:text-gray-300">
              {ar
                ? "هنوديك لصفحة تسجيل الدخول..."
                : "Redirecting you to sign in..."}
            </p>
          </div>
        ) : (
          <>
            <h1 className="text-2xl font-extrabold text-gray-900 dark:text-white text-center mb-6">
              {ar ? "كلمة مرور جديدة" : "Set a new password"}
            </h1>

            {error && (
              <div className="mb-4 p-3 text-sm bg-red-500/10 border border-red-500/20 text-red-600 dark:text-red-400 rounded-2xl text-center">
                {error}
              </div>
            )}

            <form onSubmit={submit} className="space-y-4">
              {field(
                password,
                setPassword,
                ar ? "كلمة المرور الجديدة" : "New password",
              )}
              {field(
                confirm,
                setConfirm,
                ar ? "تأكيد كلمة المرور" : "Confirm password",
              )}
              <p className="text-xs text-gray-500 dark:text-gray-400">
                {ar
                  ? "8 حروف على الأقل، وتحتوي على حرف صغير ورقم."
                  : "At least 8 characters, with a lowercase letter and a digit."}
              </p>
              <button
                type="submit"
                disabled={loading}
                className="w-full py-3.5 bg-yellow-300 hover:bg-yellow-400 text-slate-900 font-bold text-sm rounded-full flex items-center justify-center gap-2 disabled:opacity-60 transition-colors"
              >
                {loading ? (
                  <Loader2 className="w-5 h-5 animate-spin" />
                ) : (
                  <span>{ar ? "حفظ كلمة المرور" : "Save password"}</span>
                )}
              </button>
            </form>
          </>
        )}
      </div>
    </div>
  );
}
