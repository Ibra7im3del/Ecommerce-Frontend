import React, { useState, useContext, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { CartContext } from "../context/CartContext";
import API, { getApiError } from "../services/api";
import { Navigation, Loader2, Banknote, CreditCard, Lock } from "lucide-react";
import { formatPrice } from "../utils/format";

const inputClass =
  "w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-xl bg-white dark:bg-gray-900 text-gray-900 dark:text-white focus:outline-none focus:border-yellow-400";

// فحص Luhn على الكلاينت عشان نكتشف الغلطة قبل الإرسال (السيرفر بيفحص تاني)
const passesLuhn = (digits) => {
  let sum = 0;
  let alt = false;
  for (let i = digits.length - 1; i >= 0; i--) {
    let n = Number(digits[i]);
    if (alt) {
      n *= 2;
      if (n > 9) n -= 9;
    }
    sum += n;
    alt = !alt;
  }
  return sum % 10 === 0;
};

const formatCardNumber = (value) =>
  value
    .replace(/\D/g, "")
    .slice(0, 19)
    .replace(/(.{4})/g, "$1 ")
    .trim();

const formatExpiry = (value) => {
  const digits = value.replace(/\D/g, "").slice(0, 4);
  return digits.length > 2
    ? `${digits.slice(0, 2)}/${digits.slice(2)}`
    : digits;
};

export default function Checkout({ lang = "ar" }) {
  const { cartItems, totalAmount, clearCart } = useContext(CartContext);
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    firstName: "",
    lastName: "",
    address: "",
    city: "",
    state: "",
    zipCode: "",
    phoneNumber: "",
  });

  const [loading, setLoading] = useState(false);
  const [gettingLocation, setGettingLocation] = useState(false);
  const [error, setError] = useState("");

  const [paymentMethod, setPaymentMethod] = useState("CashOnDelivery");
  const [paymentConfig, setPaymentConfig] = useState({
    cardEnabled: false,
    demoMode: false,
    mode: "direct",
  });
  const hosted = paymentConfig.mode === "hosted";
  const [configFailed, setConfigFailed] = useState(false);
  const [card, setCard] = useState({
    holder: "",
    number: "",
    expiry: "",
    cvv: "",
  });

  useEffect(() => {
    let cancelled = false;
    API.get("/payments/config")
      .then((res) => {
        if (!cancelled) setPaymentConfig(res.data);
      })
      .catch((err) => {
        // لو فشل جلب الإعدادات نكتفي بالدفع عند الاستلام
        console.error("Failed to load payment options:", err);
        if (!cancelled) setConfigFailed(true);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const t = {
    title: lang === "ar" ? "إتمام الطلب" : "Checkout",
    firstName: lang === "ar" ? "الاسم الأول" : "First Name",
    lastName: lang === "ar" ? "اسم العائلة" : "Last Name",
    address: lang === "ar" ? "العنوان (الشارع / المبنى)" : "Street Address",
    city: lang === "ar" ? "المدينة" : "City",
    state: lang === "ar" ? "المنطقة / المحافظة" : "State",
    zipCode: lang === "ar" ? "الرمز البريدي" : "Zip Code",
    phone: lang === "ar" ? "رقم الهاتف" : "Phone Number",
    total: lang === "ar" ? "الإجمالي الكلي:" : "Total Amount:",
    submit: lang === "ar" ? "تأكيد الطلب" : "Place Order",
    submitting: lang === "ar" ? "...جاري التأكيد" : "Processing...",
    useGps: lang === "ar" ? "استخدام موقعي الحالي (GPS)" : "Use GPS Location",
    failed:
      lang === "ar"
        ? "فشل إرسال الطلب، تحقق من البيانات."
        : "Failed to place order.",
    paymentTitle: lang === "ar" ? "طريقة الدفع" : "Payment Method",
    cash: lang === "ar" ? "الدفع عند الاستلام" : "Cash on Delivery",
    cashDesc:
      lang === "ar"
        ? "ادفع كاش للمندوب وقت التسليم"
        : "Pay the courier in cash on delivery",
    cardOpt: lang === "ar" ? "بطاقة ائتمان / فيزا" : "Credit / Debit Card",
    cardDesc: lang === "ar" ? "Visa أو Mastercard" : "Visa or Mastercard",
    cardHolder: lang === "ar" ? "اسم حامل البطاقة" : "Cardholder Name",
    cardNumber: lang === "ar" ? "رقم البطاقة" : "Card Number",
    cardExpiry: lang === "ar" ? "تاريخ الانتهاء (MM/YY)" : "Expiry (MM/YY)",
    cardCvv: lang === "ar" ? "كود الأمان (CVV)" : "CVV",
    demoNote:
      lang === "ar"
        ? "وضع تجريبي: مفيش فلوس بتتسحب. جرّب البطاقة 4242 4242 4242 4242 بأي تاريخ مستقبلي وأي CVV، والبطاقة 4000 0000 0000 0002 للرفض."
        : "Test mode: no real charge. Use card 4242 4242 4242 4242 with any future date and any CVV; use 4000 0000 0000 0002 to simulate a decline.",
    secureNote:
      lang === "ar"
        ? "بيانات البطاقة مبتتخزنش عندنا."
        : "Card details are never stored on our servers.",
    invalidCard:
      lang === "ar" ? "رقم البطاقة غير صحيح." : "Invalid card number.",
    invalidExpiry:
      lang === "ar"
        ? "تاريخ الانتهاء غير صحيح أو منتهي."
        : "Invalid or expired date.",
    invalidCvv: lang === "ar" ? "كود الأمان غير صحيح." : "Invalid CVV.",
    hostedNote:
      lang === "ar"
        ? "هتتحول لصفحة دفع آمنة تابعة لبوابة الدفع عشان تكمّل بيانات البطاقة، ومبنشوفش بيانات بطاقتك."
        : "You'll be redirected to the payment provider's secure page to enter your card details. We never see your card.",
    configFailed:
      lang === "ar"
        ? "تعذر تحميل طرق الدفع الأخرى حالياً، المتاح الدفع عند الاستلام فقط."
        : "Other payment options could not be loaded; only cash on delivery is available.",
    note:
      lang === "ar"
        ? "السعر النهائي بيتحدد من السيرفر وقت تأكيد الطلب."
        : "The final price is confirmed by the server when you place the order.",
  };

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleGetLocation = () => {
    if (!navigator.geolocation) {
      setError(
        lang === "ar"
          ? "خاصية تحديد الموقع غير مدعومة في متصفحك."
          : "Geolocation is not supported by your browser.",
      );
      return;
    }

    setGettingLocation(true);
    navigator.geolocation.getCurrentPosition(
      (position) => {
        const { latitude, longitude } = position.coords;
        setFormData((prev) => ({
          ...prev,
          address: `https://maps.google.com/?q=${latitude},${longitude}`,
        }));
        setGettingLocation(false);
      },
      (err) => {
        console.error("Location error:", err);
        setError(
          lang === "ar"
            ? "تعذر تحديد موقعك الحالي تلقائيًا."
            : "Failed to retrieve location.",
        );
        setGettingLocation(false);
      },
      { timeout: 10000 },
    );
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (loading || cartItems.length === 0) return;
    setError("");

    let cardPayload = null;
    if (paymentMethod === "Card" && !hosted) {
      const digits = card.number.replace(/\D/g, "");
      const [mm, yy] = card.expiry.split("/");
      const month = Number(mm);
      const year = 2000 + Number(yy);
      const now = new Date();

      if (digits.length < 13 || !passesLuhn(digits)) {
        setError(t.invalidCard);
        return;
      }
      if (
        !mm ||
        !yy ||
        yy.length !== 2 ||
        month < 1 ||
        month > 12 ||
        year < now.getFullYear() ||
        (year === now.getFullYear() && month < now.getMonth() + 1)
      ) {
        setError(t.invalidExpiry);
        return;
      }
      if (!/^\d{3,4}$/.test(card.cvv)) {
        setError(t.invalidCvv);
        return;
      }

      cardPayload = {
        cardHolder: card.holder,
        cardNumber: digits,
        expiryMonth: month,
        expiryYear: year,
        cvv: card.cvv,
      };
    }

    setLoading(true);

    try {
      // السيرفر بياخد productId و quantity بس، والسعر بيتحسب عنده من الداتابيز
      const orderData = {
        shippingAddress: {
          firstName: formData.firstName,
          lastName: formData.lastName,
          street: formData.address,
          city: formData.city,
          state: formData.state,
          zipCode: formData.zipCode,
          country: "Egypt",
        },
        phoneNumber: formData.phoneNumber,
        items: cartItems.map((item) => ({
          productId: item.id,
          quantity: item.quantity,
        })),
        paymentMethod,
        card: cardPayload,
      };

      const res = await API.post("/orders", orderData);
      setCard({ holder: "", number: "", expiry: "", cvv: "" });
      clearCart();

      if (res.data?.paymentUrl) {
        // دفع حقيقي: نحوّل العميل لصفحة بوابة الدفع
        window.location.assign(res.data.paymentUrl);
        return;
      }
      navigate(`/order-success?order=${res.data.order.id}`);
    } catch (err) {
      console.error("Error creating order:", err.response?.data || err);
      setError(getApiError(err, t.failed));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container mx-auto px-4 py-8 max-w-3xl">
      <h1 className="text-3xl font-bold mb-8 text-center text-gray-800 dark:text-white">
        {t.title}
      </h1>

      <form
        onSubmit={handleSubmit}
        className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 p-6 md:p-8 rounded-2xl shadow-xl space-y-6"
      >
        {error && (
          <div className="p-4 text-sm bg-red-500/10 border border-red-500/20 text-red-600 dark:text-red-400 rounded-xl font-medium">
            {error}
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-1">
              {t.firstName}
            </label>
            <input
              type="text"
              name="firstName"
              value={formData.firstName}
              onChange={handleChange}
              required
              className={inputClass}
            />
          </div>
          <div>
            <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-1">
              {t.lastName}
            </label>
            <input
              type="text"
              name="lastName"
              value={formData.lastName}
              onChange={handleChange}
              required
              className={inputClass}
            />
          </div>
        </div>

        <div>
          <div className="flex justify-between items-center mb-1">
            <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300">
              {t.address}
            </label>
            <button
              type="button"
              onClick={handleGetLocation}
              disabled={gettingLocation}
              className="inline-flex items-center gap-1.5 text-xs text-yellow-700 dark:text-yellow-300 hover:underline font-semibold bg-yellow-100 dark:bg-yellow-900/30 px-3 py-1 rounded-full transition-colors"
            >
              {gettingLocation ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <Navigation className="w-3.5 h-3.5" />
              )}
              <span>{t.useGps}</span>
            </button>
          </div>
          <input
            type="text"
            name="address"
            value={formData.address}
            onChange={handleChange}
            placeholder={
              lang === "ar"
                ? "اكتب عنوانك بالتفصيل أو اضغط زر GPS"
                : "Enter full street address or click GPS"
            }
            required
            className={`${inputClass} text-sm`}
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-1">
              {t.city}
            </label>
            <input
              type="text"
              name="city"
              value={formData.city}
              onChange={handleChange}
              required
              className={inputClass}
            />
          </div>
          <div>
            <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-1">
              {t.state}
            </label>
            <input
              type="text"
              name="state"
              value={formData.state}
              onChange={handleChange}
              className={inputClass}
            />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-1">
              {t.zipCode}
            </label>
            <input
              type="text"
              name="zipCode"
              value={formData.zipCode}
              onChange={handleChange}
              className={inputClass}
            />
          </div>
          <div>
            <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-1">
              {t.phone}
            </label>
            <input
              type="tel"
              name="phoneNumber"
              value={formData.phoneNumber}
              onChange={handleChange}
              required
              minLength={7}
              maxLength={20}
              className={inputClass}
            />
          </div>
        </div>

        {/* طريقة الدفع */}
        <div>
          <h2 className="text-lg font-bold text-gray-800 dark:text-white mb-3">
            {t.paymentTitle}
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <label
              className={`flex items-start gap-3 p-4 rounded-xl border cursor-pointer transition-colors ${
                paymentMethod === "CashOnDelivery"
                  ? "border-yellow-400 bg-yellow-50 dark:bg-yellow-900/20"
                  : "border-gray-200 dark:border-gray-600 hover:border-gray-300"
              }`}
            >
              <input
                type="radio"
                name="paymentMethod"
                value="CashOnDelivery"
                checked={paymentMethod === "CashOnDelivery"}
                onChange={() => setPaymentMethod("CashOnDelivery")}
                className="mt-1"
              />
              <div>
                <span className="flex items-center gap-2 font-semibold text-gray-900 dark:text-white">
                  <Banknote className="w-5 h-5 text-emerald-500" />
                  {t.cash}
                </span>
                <span className="text-xs text-gray-500 dark:text-gray-400">
                  {t.cashDesc}
                </span>
              </div>
            </label>

            {paymentConfig.cardEnabled && (
              <label
                className={`flex items-start gap-3 p-4 rounded-xl border cursor-pointer transition-colors ${
                  paymentMethod === "Card"
                    ? "border-yellow-400 bg-yellow-50 dark:bg-yellow-900/20"
                    : "border-gray-200 dark:border-gray-600 hover:border-gray-300"
                }`}
              >
                <input
                  type="radio"
                  name="paymentMethod"
                  value="Card"
                  checked={paymentMethod === "Card"}
                  onChange={() => setPaymentMethod("Card")}
                  className="mt-1"
                />
                <div>
                  <span className="flex items-center gap-2 font-semibold text-gray-900 dark:text-white">
                    <CreditCard className="w-5 h-5 text-yellow-400" />
                    {t.cardOpt}
                  </span>
                  <span className="text-xs text-gray-500 dark:text-gray-400">
                    {t.cardDesc}
                  </span>
                </div>
              </label>
            )}
          </div>

          {configFailed && (
            <p className="mt-3 text-xs text-yellow-700 dark:text-yellow-300">
              {t.configFailed}
            </p>
          )}

          {paymentMethod === "Card" && hosted && (
            <div className="mt-4 p-4 rounded-xl bg-gray-50 dark:bg-gray-900/40 border border-gray-200 dark:border-gray-700">
              <p className="flex items-start gap-2 text-sm text-gray-600 dark:text-gray-300">
                <Lock className="w-4 h-4 mt-0.5 flex-shrink-0" />
                {t.hostedNote}
              </p>
            </div>
          )}

          {paymentMethod === "Card" && !hosted && (
            <div className="mt-4 space-y-4 p-4 rounded-xl bg-gray-50 dark:bg-gray-900/40 border border-gray-200 dark:border-gray-700">
              {paymentConfig.demoMode && (
                <div className="p-3 text-xs bg-yellow-400/10 border border-yellow-400/30 text-yellow-700 dark:text-yellow-300 rounded-xl">
                  {t.demoNote}
                </div>
              )}

              <div>
                <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-1">
                  {t.cardHolder}
                </label>
                <input
                  type="text"
                  autoComplete="cc-name"
                  value={card.holder}
                  onChange={(e) => setCard({ ...card, holder: e.target.value })}
                  required
                  maxLength={100}
                  className={inputClass}
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-1">
                  {t.cardNumber}
                </label>
                <input
                  type="text"
                  inputMode="numeric"
                  autoComplete="cc-number"
                  dir="ltr"
                  placeholder="1234 5678 9012 3456"
                  value={card.number}
                  onChange={(e) =>
                    setCard({
                      ...card,
                      number: formatCardNumber(e.target.value),
                    })
                  }
                  required
                  className={inputClass}
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-1">
                    {t.cardExpiry}
                  </label>
                  <input
                    type="text"
                    inputMode="numeric"
                    autoComplete="cc-exp"
                    dir="ltr"
                    placeholder="MM/YY"
                    value={card.expiry}
                    onChange={(e) =>
                      setCard({ ...card, expiry: formatExpiry(e.target.value) })
                    }
                    required
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-1">
                    {t.cardCvv}
                  </label>
                  <input
                    type="password"
                    inputMode="numeric"
                    autoComplete="cc-csc"
                    dir="ltr"
                    maxLength={4}
                    placeholder="•••"
                    value={card.cvv}
                    onChange={(e) =>
                      setCard({
                        ...card,
                        cvv: e.target.value.replace(/\D/g, ""),
                      })
                    }
                    required
                    className={inputClass}
                  />
                </div>
              </div>

              <p className="flex items-center gap-1.5 text-xs text-gray-500 dark:text-gray-400">
                <Lock className="w-3.5 h-3.5" />
                {t.secureNote}
              </p>
            </div>
          )}
        </div>

        <div className="pt-4 border-t border-gray-100 dark:border-gray-700 flex flex-wrap justify-between items-center gap-4">
          <div>
            <span className="text-gray-500 dark:text-gray-400 text-sm block">
              {t.total}
            </span>
            <span className="text-2xl font-extrabold text-yellow-700 dark:text-yellow-300">
              {formatPrice(totalAmount, lang, { fixed: true })}
            </span>
            <span className="text-xs text-gray-400 block mt-1">{t.note}</span>
          </div>

          <button
            type="submit"
            disabled={loading || cartItems.length === 0}
            className="w-full sm:w-auto bg-yellow-300 hover:bg-yellow-400 text-slate-900 font-bold px-8 py-3 rounded-full shadow-lg transition-colors disabled:opacity-50"
          >
            {loading ? t.submitting : t.submit}
          </button>
        </div>
      </form>
    </div>
  );
}
