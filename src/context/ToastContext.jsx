import React, { createContext, useCallback, useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { CheckCircle2, AlertTriangle, X } from "lucide-react";

export const ToastContext = createContext({ showToast: () => {} });

// لازم يتحط جوه <Router> عشان رابط "عرض السلة"
export function ToastProvider({ children }) {
  const [toast, setToast] = useState(null);
  const timer = useRef(null);

  const hide = useCallback(() => setToast(null), []);

  const showToast = useCallback((message, options = {}) => {
    const { type = "success", actionLabel, actionTo, duration = 3000 } = options;
    clearTimeout(timer.current);
    setToast({ id: Date.now(), message, type, actionLabel, actionTo });
    timer.current = setTimeout(() => setToast(null), duration);
  }, []);

  useEffect(() => () => clearTimeout(timer.current), []);

  const isWarning = toast?.type === "warning";

  return (
    <ToastContext.Provider value={{ showToast }}>
      {children}

      <style>{`@keyframes toastIn{from{opacity:0;transform:translateY(14px) scale(.97)}to{opacity:1;transform:none}}`}</style>

      <div
        className="fixed inset-x-0 bottom-6 z-[100] flex justify-center px-4 pointer-events-none"
        aria-live="polite"
      >
        {toast && (
          <div
            key={toast.id}
            style={{ animation: "toastIn .25s ease-out" }}
            className="pointer-events-auto flex items-center gap-3 max-w-md w-full sm:w-auto bg-slate-900 text-white border border-slate-700 shadow-2xl rounded-xl ps-4 pe-3 py-3"
          >
            {isWarning ? (
              <AlertTriangle className="w-5 h-5 text-yellow-300 flex-shrink-0" />
            ) : (
              <CheckCircle2 className="w-5 h-5 text-emerald-400 flex-shrink-0" />
            )}

            <span className="text-sm font-medium flex-1">{toast.message}</span>

            {toast.actionTo && (
              <Link
                to={toast.actionTo}
                onClick={hide}
                className="text-sm font-bold text-yellow-300 hover:text-yellow-200 whitespace-nowrap transition-colors"
              >
                {toast.actionLabel}
              </Link>
            )}

            <button
              onClick={hide}
              className="p-1 text-gray-400 hover:text-white rounded-xl transition-colors"
              aria-label="Close"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        )}
      </div>
    </ToastContext.Provider>
  );
}
