import { useContext } from "react";
import { CartContext } from "../context/CartContext";
import { ToastContext } from "../context/ToastContext";
import { productName } from "../utils/format";

// بيضيف للسلة ويطلّع رسالة مناسبة (تمت الإضافة / وصلت للحد الأقصى / غير متوفر)
export default function useAddToCart(lang = "ar") {
  const { addToCart } = useContext(CartContext);
  const { showToast } = useContext(ToastContext);
  const ar = lang === "ar";

  return (product) => {
    const result = addToCart(product);

    if (result === "added") {
      showToast(
        ar
          ? `تمت إضافة «${productName(product, lang)}» إلى السلة`
          : `"${productName(product, lang)}" added to cart`,
        { actionLabel: ar ? "عرض السلة" : "View cart", actionTo: "/cart" },
      );
    } else if (result === "max") {
      showToast(
        ar
          ? "وصلت للحد الأقصى المتاح من المخزون"
          : "You've reached the maximum available stock",
        { type: "warning" },
      );
    } else if (result === "out") {
      showToast(
        ar ? "المنتج غير متوفر حالياً" : "This product is out of stock",
        { type: "warning" },
      );
    }
  };
}
