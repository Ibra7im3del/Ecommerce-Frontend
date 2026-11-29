import React, { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { CheckCircle2, XCircle, Loader2 } from "lucide-react";
import API, { getApiError } from "../services/api";

// صفحة بترجّع لها بوابة الدفع. مبنصدّقش بارامترات الـ URL، بنسأل السيرفر عن حالة الطلب
// (السيرفر بيتأكد من بوابة الدفع بالـ webhook)
export default function PaymentResult({ lang = "ar" }) {
  const ar = lang === "ar";
  const [params] = useSearchParams();
  const orderId = params.get("order");

  const [status, setStatus] = useState("checking"); // checking | paid | failed | timeout
  const [error, setError] = useState("");
  const [retrying, setRetrying] = useState(false);

  useEffect(() => {
    if (!orderId) return;
    let cancelled = false;
    let attempts = 0;

    const poll = async () => {
      try {
        const { data } = await API.get(`/orders/${orderId}`);
        const s = String(data.status).toUpperCase();
        if (cancelled) return;

        if (s === "AWAITINGPAYMENT") {
          attempts += 1;
          if (attempts >= 15) setStatus("timeout");
          else setTimeout(poll, 2000);
        } else if (s === "PAYMENTFAILED" || s === "CANCELLED") {
          setStatus("failed");
        } else {
          setStatus("paid");
        }
      } catch (err) {
        if (!cancelled) setStatus("timeout");
      }
    };

    poll();
    return () => {
      cancelled = true;
    };
  }, [orderId]);

  const retry = async () => {
    setRetrying(true);
    setError("");
    try {
      const res = await API.post(`/orders/${orderId}/pay`);
      if (res.data?.paymentUrl) window.location.assign(res.data.paymentUrl);
    } catch (err) {
      setError(getApiError(err, ar ? "تعذر بدء الدفع، حاول مرة أخرى." : "Could not start the payment."));
      setRetrying(false);
    }
  };

  const pillPrimary =
    "inline-block bg-yellow-300 hover:bg-yellow-400 text-slate-900 font-bold px-6 py-3 rounded-full transition-colors";
  const pillGhost =
    "inline-block bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 text-gray-800 dark:text-gray-200 font-semibold px-6 py-3 rounded-full hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors";

  return (
    <div className="container mx-auto px-4 py-16 max-w-lg text-center">
      <div className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-3xl p-10 shadow-lg">
        {status === "checking" && (
          <>
            <Loader2 className="w-14 h-14 mx-auto mb-4 animate-spin text-yellow-500" />
            <h1 className="text-xl font-bold text-gray-900 dark:text-white">
              {ar ? "بنأكد عملية الدفع..." : "Confirming your payment..."}
            </h1>
            <p className="mt-2 text-sm text-gray-500 dark:text-gray-400">
              {ar ? "متقفلش الصفحة لحظات." : "Please keep this page open for a moment."}
            </p>
          </>
        )}

        {status === "paid" && (
          <>
            <CheckCircle2 className="w-16 h-16 mx-auto mb-4 text-green-500" />
            <h1 className="text-2xl font-extrabold text-gray-900 dark:text-white">
              {ar ? "تم الدفع بنجاح" : "Payment successful"}
            </h1>
            <p className="mt-2 text-gray-600 dark:text-gray-300">
              {ar ? `طلبك رقم #${orderId} اتسجل وجاري تجهيزه.` : `Your order #${orderId} is confirmed.`}
            </p>
            <div className="mt-8 flex flex-wrap justify-center gap-3">
              <Link to="/my-orders" className={pillPrimary}>{ar ? "طلباتي" : "My orders"}</Link>
              <Link to="/products" className={pillGhost}>{ar ? "كمّل تسوق" : "Keep shopping"}</Link>
            </div>
          </>
        )}

        {status === "failed" && (
          <>
            <XCircle className="w-16 h-16 mx-auto mb-4 text-red-500" />
            <h1 className="text-2xl font-extrabold text-gray-900 dark:text-white">
              {ar ? "الدفع ما تمش" : "Payment was not completed"}
            </h1>
            <p className="mt-2 text-gray-600 dark:text-gray-300">
              {ar ? "مفيش فلوس اتسحبت. تقدر تحاول تاني." : "You have not been charged. You can try again."}
            </p>
            {error && <p className="mt-3 text-sm text-red-500">{error}</p>}
            <div className="mt-8 flex flex-wrap justify-center gap-3">
              <button onClick={retry} disabled={retrying} className={`${pillPrimary} disabled:opacity-60`}>
                {retrying ? "..." : ar ? "حاول الدفع تاني" : "Try again"}
              </button>
              <Link to="/my-orders" className={pillGhost}>{ar ? "طلباتي" : "My orders"}</Link>
            </div>
          </>
        )}

        {status === "timeout" && (
          <>
            <Loader2 className="w-14 h-14 mx-auto mb-4 text-yellow-500" />
            <h1 className="text-xl font-bold text-gray-900 dark:text-white">
              {ar ? "لسه مستنيين تأكيد الدفع" : "Still waiting for confirmation"}
            </h1>
            <p className="mt-2 text-sm text-gray-600 dark:text-gray-300">
              {ar
                ? "ممكن التأكيد يتأخر دقايق. شوف حالة طلبك من صفحة طلباتي."
                : "Confirmation can take a few minutes. Check your order status in My orders."}
            </p>
            <div className="mt-8">
              <Link to="/my-orders" className={pillPrimary}>{ar ? "طلباتي" : "My orders"}</Link>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
