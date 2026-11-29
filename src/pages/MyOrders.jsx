import React, { useState, useEffect } from "react";
import API, { getApiError } from "../services/api";
import { formatPrice } from "../utils/format";
import {
  Package,
  Clock,
  Truck,
  CheckCircle2,
  XCircle,
  MapPin,
  Calendar,
  ExternalLink,
  Loader2,
  Phone,
} from "lucide-react";

const badge = (cls, Icon, text) => (
  <span
    className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold border ${cls}`}
  >
    <Icon className="w-3.5 h-3.5" />
    {text}
  </span>
);

export default function MyOrders({ lang = "ar" }) {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const ar = lang === "ar";

  useEffect(() => {
    const fetchOrders = async () => {
      try {
        const response = await API.get("/orders");
        setOrders(response.data);
        setError(null);
      } catch (err) {
        console.error("Error fetching orders:", err);
        setError(
          ar
            ? "حدث خطأ أثناء جلب الطلبات السابقة."
            : "Failed to load order history.",
        );
      } finally {
        setLoading(false);
      }
    };

    fetchOrders();
  }, [ar]);

  // الـ Status بيرجع من السيرفر كنص: Pending / PaymentReceived / Processing / Shipped / Delivered / Cancelled / PaymentFailed
  const renderStatusBadge = (status) => {
    switch (String(status ?? "").toUpperCase()) {
      case "DELIVERED":
        return badge(
          "bg-green-500/10 text-green-500 border-green-500/20",
          CheckCircle2,
          ar ? "تم التسليم" : "Delivered",
        );
      case "SHIPPED":
        return badge(
          "bg-yellow-400/10 text-yellow-400 border-yellow-400/20",
          Truck,
          ar ? "تم الشحن" : "Shipped",
        );
      case "PAYMENTRECEIVED":
        return badge(
          "bg-green-500/10 text-green-600 border-green-500/20",
          CheckCircle2,
          ar ? "تم الدفع" : "Paid",
        );
      case "AWAITINGPAYMENT":
        return badge(
          "bg-yellow-400/20 text-yellow-700 border-yellow-500/30",
          Clock,
          ar ? "بانتظار الدفع" : "Awaiting payment",
        );
      case "PROCESSING":
        return badge(
          "bg-yellow-500/10 text-yellow-500 border-yellow-500/20",
          Package,
          ar ? "جاري التحضير" : "Processing",
        );
      case "CANCELLED":
        return badge(
          "bg-red-500/10 text-red-500 border-red-500/20",
          XCircle,
          ar ? "ملغي" : "Cancelled",
        );
      case "PAYMENTFAILED":
        return badge(
          "bg-red-500/10 text-red-500 border-red-500/20",
          XCircle,
          ar ? "فشل الدفع" : "Payment failed",
        );
      default:
        return badge(
          "bg-yellow-400/10 text-yellow-400 border-yellow-400/20",
          Clock,
          ar ? "قيد الانتظار" : "Pending",
        );
    }
  };

  const [payingId, setPayingId] = useState(null);
  const [payError, setPayError] = useState("");

  const handlePay = async (orderId) => {
    setPayingId(orderId);
    setPayError("");
    try {
      const res = await API.post(`/orders/${orderId}/pay`);
      if (res.data?.paymentUrl) window.location.assign(res.data.paymentUrl);
    } catch (err) {
      setPayError(
        getApiError(
          err,
          ar
            ? "تعذر بدء الدفع، حاول مرة أخرى."
            : "Could not start the payment.",
        ),
      );
      setPayingId(null);
    }
  };

  const [cancellingId, setCancellingId] = useState(null);

  const handleCancel = async (orderId) => {
    if (!window.confirm(ar ? "تأكيد إلغاء الطلب؟" : "Cancel this order?"))
      return;
    setCancellingId(orderId);
    setPayError("");
    try {
      const res = await API.post(`/orders/${orderId}/cancel`);
      setOrders((prev) => prev.map((o) => (o.id === orderId ? res.data : o)));
    } catch (err) {
      setPayError(
        getApiError(
          err,
          ar ? "تعذر إلغاء الطلب." : "Could not cancel the order.",
        ),
      );
    } finally {
      setCancellingId(null);
    }
  };

  const formatAddress = (addr) => {
    if (!addr) return "—";
    return (
      [addr.street, addr.city, addr.state].filter(Boolean).join(", ") || "—"
    );
  };

  const mapsLink = (addr) => {
    if (!addr) return null;
    if (addr.street?.startsWith("http")) return addr.street;
    const text = formatAddress(addr);
    if (text === "—") return null;
    return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(text)}`;
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-[60vh]">
        <Loader2 className="w-10 h-10 animate-spin text-yellow-400" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="container mx-auto px-4 py-12 text-center text-red-400 font-medium">
        {error}
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8 max-w-4xl">
      <h1 className="text-3xl font-bold mb-8 text-gray-900 dark:text-white flex items-center gap-3">
        <Package className="w-8 h-8 text-yellow-400" />
        <span>{ar ? "طلباتي السابقة" : "My Previous Orders"}</span>
      </h1>

      {payError && (
        <div className="mb-6 p-4 text-sm bg-red-500/10 border border-red-500/20 text-red-600 rounded-xl">
          {payError}
        </div>
      )}

      {orders.length === 0 ? (
        <div className="bg-white dark:bg-slate-800/40 border border-gray-200 dark:border-slate-700/60 rounded-2xl p-12 text-center shadow-sm">
          <p className="text-lg text-gray-600 dark:text-gray-300">
            {ar
              ? "لا توجد لديك طلبات سابقة حتى الآن."
              : "You have no previous orders."}
          </p>
        </div>
      ) : (
        <div className="space-y-6">
          {orders.map((order) => {
            const link = mapsLink(order.shipToAddress);
            const canCancel = [
              "PENDING",
              "AWAITINGPAYMENT",
              "PAYMENTFAILED",
            ].includes(String(order.status).toUpperCase());
            const cardUnpaid =
              order.paymentMethod === "Card" &&
              ["AWAITINGPAYMENT", "PAYMENTFAILED"].includes(
                String(order.status).toUpperCase(),
              );

            return (
              <div
                key={order.id}
                className="bg-white dark:bg-slate-800/60 border border-gray-200 dark:border-slate-700/80 rounded-2xl p-6 shadow-sm dark:shadow-none transition-colors"
              >
                <div className="flex flex-wrap justify-between items-center gap-4 pb-4 border-b border-gray-200 dark:border-slate-700/60">
                  <div>
                    <h3 className="text-xl font-bold text-gray-900 dark:text-white">
                      {ar ? `طلب رقم #${order.id}` : `Order #${order.id}`}
                    </h3>
                    <div className="flex items-center gap-2 text-xs text-gray-500 dark:text-gray-400 mt-1">
                      <Calendar className="w-3.5 h-3.5" />
                      <span>
                        {order.orderDate
                          ? new Date(order.orderDate).toLocaleDateString(
                              ar ? "ar-EG" : "en-GB",
                            )
                          : "—"}
                      </span>
                    </div>
                  </div>
                  <div className="flex flex-col items-end gap-1.5">
                    {renderStatusBadge(order.status)}
                    <span className="text-xs text-gray-500 dark:text-gray-400">
                      {order.paymentMethod !== "Card"
                        ? ar
                          ? "الدفع: عند الاستلام"
                          : "Payment: Cash on delivery"
                        : cardUnpaid
                          ? ar
                            ? "الدفع: بطاقة (لم يتم الدفع)"
                            : "Payment: card (not paid)"
                          : `${ar ? "تم الدفع بالبطاقة" : "Paid by card"}${order.cardLast4 ? ` •••• ${order.cardLast4}` : ""}`}
                    </span>
                  </div>
                </div>

                <div className="bg-gray-50 dark:bg-slate-900/50 rounded-xl p-3.5 my-4 flex flex-wrap items-center justify-between text-sm border border-gray-200 dark:border-slate-800 gap-3">
                  <div className="flex items-center gap-2.5">
                    <MapPin className="w-5 h-5 text-red-400 flex-shrink-0" />
                    <div>
                      <span className="text-xs text-gray-500 dark:text-gray-400 block">
                        {ar ? "عنوان التوصيل:" : "Delivery Address:"}
                      </span>
                      <span className="font-medium text-gray-800 dark:text-white break-all">
                        {formatAddress(order.shipToAddress)}
                      </span>
                      {order.phoneNumber && (
                        <span className="flex items-center gap-1 text-xs text-gray-500 dark:text-gray-400 mt-1">
                          <Phone className="w-3 h-3" />
                          <span dir="ltr">{order.phoneNumber}</span>
                        </span>
                      )}
                    </div>
                  </div>

                  {link && (
                    <a
                      href={link}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 text-xs text-yellow-700 dark:text-yellow-300 hover:text-yellow-700 dark:hover:text-yellow-200 font-medium bg-yellow-50 dark:bg-yellow-400/10 hover:bg-yellow-100 dark:hover:bg-yellow-400/20 px-3 py-1.5 rounded-full transition-colors border border-yellow-200 dark:border-yellow-400/20"
                    >
                      <span>{ar ? "الموقع على الخريطة" : "Location"}</span>
                      <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                  )}
                </div>

                {cardUnpaid && (
                  <div className="flex flex-wrap items-center justify-between gap-3 mb-4 p-3 rounded-xl bg-yellow-50 dark:bg-yellow-900/10 border border-yellow-300/60">
                    <span className="text-sm text-gray-700 dark:text-gray-300">
                      {ar
                        ? "الطلب ده لسه مدفعش."
                        : "This order has not been paid yet."}
                    </span>
                    <button
                      onClick={() => handlePay(order.id)}
                      disabled={payingId === order.id}
                      className="bg-yellow-300 hover:bg-yellow-400 text-slate-900 font-bold text-sm px-5 py-2 rounded-full transition-colors disabled:opacity-60"
                    >
                      {payingId === order.id
                        ? "..."
                        : ar
                          ? "ادفع الآن"
                          : "Pay now"}
                    </button>
                  </div>
                )}

                <div className="space-y-1 pt-2">
                  {(order.items || []).map((item, idx) => (
                    <div
                      key={`${item.productId}-${idx}`}
                      className="flex justify-between items-center gap-3 text-sm py-3 border-b border-gray-100 dark:border-slate-700/30 last:border-0"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        {item.pictureUrl ? (
                          <img
                            src={item.pictureUrl}
                            alt={item.productName}
                            loading="lazy"
                            onError={(e) => {
                              e.currentTarget.style.visibility = "hidden";
                            }}
                            className="w-14 h-14 rounded-xl object-cover bg-gray-100 dark:bg-slate-700 border border-gray-100 dark:border-slate-700 flex-shrink-0"
                          />
                        ) : (
                          <div className="w-14 h-14 rounded-xl bg-gray-100 dark:bg-slate-700 flex-shrink-0" />
                        )}
                        <div className="min-w-0">
                          <p className="font-semibold text-gray-900 dark:text-white">
                            {item.productName || (ar ? "منتج" : "Product")}
                          </p>
                          <p className="text-xs text-gray-500 dark:text-gray-400">
                            {ar ? "الكمية: " : "Qty: "}
                            {item.quantity}
                          </p>
                        </div>
                      </div>
                      <span className="font-bold text-gray-800 dark:text-gray-200 whitespace-nowrap">
                        {formatPrice(
                          Number(item.unitPrice) * item.quantity,
                          lang,
                          { fixed: true },
                        )}
                      </span>
                    </div>
                  ))}
                </div>

                <div className="pt-4 mt-3 border-t border-gray-200 dark:border-slate-700/60 flex justify-between items-center">
                  <span className="text-gray-700 dark:text-gray-300 font-medium">
                    {ar ? "الإجمالي الكلي:" : "Total Amount:"}
                  </span>
                  <span className="text-xl font-extrabold text-yellow-700 dark:text-yellow-300">
                    {formatPrice(order.subtotal, lang, { fixed: true })}
                  </span>
                </div>

                {canCancel && (
                  <div className="mt-4 text-end">
                    <button
                      onClick={() => handleCancel(order.id)}
                      disabled={cancellingId === order.id}
                      className="text-sm font-semibold text-red-600 border border-red-300 hover:bg-red-50 dark:hover:bg-red-950/30 px-5 py-2 rounded-full transition-colors disabled:opacity-60"
                    >
                      {cancellingId === order.id
                        ? "..."
                        : ar
                          ? "إلغاء الطلب"
                          : "Cancel order"}
                    </button>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}