import React, { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { CheckCircle2, Loader2, MapPin, Phone, Banknote, CreditCard } from "lucide-react";
import API from "../services/api";
import { formatPrice } from "../utils/format";

const pillPrimary =
  "inline-block bg-yellow-300 hover:bg-yellow-400 text-slate-900 font-bold px-6 py-3 rounded-full transition-colors";
const pillGhost =
  "inline-block bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 text-gray-800 dark:text-gray-200 font-semibold px-6 py-3 rounded-full hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors";

export default function OrderSuccess({ lang = "ar" }) {
  const ar = lang === "ar";
  const [params] = useSearchParams();
  const orderId = params.get("order");

  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(Boolean(orderId));
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    if (!orderId) return;
    let cancelled = false;
    API.get(`/orders/${orderId}`)
      .then((res) => !cancelled && setOrder(res.data))
      .catch(() => !cancelled && setFailed(true))
      .finally(() => !cancelled && setLoading(false));
    return () => {
      cancelled = true;
    };
  }, [orderId]);

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-[60vh]">
        <Loader2 className="w-10 h-10 animate-spin text-yellow-500" />
      </div>
    );
  }

  if (!orderId || failed || !order) {
    return (
      <div className="container mx-auto px-4 py-16 max-w-lg text-center">
        <p className="text-gray-600 dark:text-gray-300 mb-6">
          {ar ? "تعذر عرض تفاصيل الطلب، بس طلبك اتسجل." : "We couldn't load the order details, but your order was placed."}
        </p>
        <Link to="/my-orders" className={pillPrimary}>{ar ? "طلباتي" : "My orders"}</Link>
      </div>
    );
  }

  const isCard = order.paymentMethod === "Card";
  const addr = order.shipToAddress || {};
  const address = [addr.street, addr.city, addr.state].filter(Boolean).join(", ");

  return (
    <div className="container mx-auto px-4 py-10 max-w-2xl">
      <div className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-3xl p-6 md:p-10 shadow-lg">
        <div className="text-center">
          <CheckCircle2 className="w-16 h-16 mx-auto mb-4 text-green-500" />
          <h1 className="text-2xl md:text-3xl font-extrabold text-gray-900 dark:text-white">
            {ar ? "تم استلام طلبك" : "Order received"}
          </h1>
          <p className="mt-2 text-gray-600 dark:text-gray-300">
            {ar ? `رقم طلبك #${order.id}` : `Your order number is #${order.id}`}
          </p>
        </div>

        <div className="mt-8 space-y-3 text-sm">
          <div className="flex items-start gap-3 p-4 rounded-xl bg-gray-50 dark:bg-gray-900/40 border border-gray-200 dark:border-gray-700">
            {isCard ? (
              <CreditCard className="w-5 h-5 mt-0.5 text-yellow-600 flex-shrink-0" />
            ) : (
              <Banknote className="w-5 h-5 mt-0.5 text-emerald-500 flex-shrink-0" />
            )}
            <span className="text-gray-800 dark:text-gray-200">
              {isCard
                ? ar ? "تم الدفع بالبطاقة." : "Paid by card."
                : ar
                ? `الدفع عند الاستلام: جهّز ${formatPrice(order.subtotal, lang, { fixed: true })} للمندوب.`
                : `Cash on delivery: please have ${formatPrice(order.subtotal, lang, { fixed: true })} ready.`}
            </span>
          </div>

          <div className="flex items-start gap-3 p-4 rounded-xl bg-gray-50 dark:bg-gray-900/40 border border-gray-200 dark:border-gray-700">
            <MapPin className="w-5 h-5 mt-0.5 text-red-400 flex-shrink-0" />
            <div className="text-gray-800 dark:text-gray-200 break-all">
              <p>{address || "—"}</p>
              {order.phoneNumber && (
                <p className="flex items-center gap-1 mt-1 text-gray-500 dark:text-gray-400">
                  <Phone className="w-3.5 h-3.5" />
                  <span dir="ltr">{order.phoneNumber}</span>
                </p>
              )}
            </div>
          </div>
        </div>

        <div className="mt-6 space-y-2">
          {(order.items || []).map((item, idx) => (
            <div
              key={`${item.productId}-${idx}`}
              className="flex justify-between gap-3 text-sm py-2 border-b border-gray-100 dark:border-gray-700 last:border-0"
            >
              <span className="text-gray-800 dark:text-gray-200">
                {item.productName} <span className="text-gray-400">× {item.quantity}</span>
              </span>
              <span className="font-bold text-gray-900 dark:text-white whitespace-nowrap">
                {formatPrice(Number(item.unitPrice) * item.quantity, lang, { fixed: true })}
              </span>
            </div>
          ))}
        </div>

        <div className="mt-4 pt-4 border-t border-gray-200 dark:border-gray-700 flex justify-between items-center">
          <span className="font-medium text-gray-700 dark:text-gray-300">
            {ar ? "الإجمالي" : "Total"}
          </span>
          <span className="text-xl font-extrabold text-yellow-700 dark:text-yellow-300">
            {formatPrice(order.subtotal, lang, { fixed: true })}
          </span>
        </div>

        <p className="mt-6 text-center text-sm text-gray-500 dark:text-gray-400">
          {ar ? "تقدر تتابع حالة طلبك في أي وقت من صفحة طلباتي." : "You can follow your order status anytime in My orders."}
        </p>

        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <Link to="/my-orders" className={pillPrimary}>{ar ? "طلباتي" : "My orders"}</Link>
          <Link to="/products" className={pillGhost}>{ar ? "كمّل تسوق" : "Keep shopping"}</Link>
        </div>
      </div>
    </div>
  );
}