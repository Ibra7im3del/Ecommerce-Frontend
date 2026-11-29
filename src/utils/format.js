export const formatPrice = (
  value,
  lang = "ar",
  { short = false, fixed = false } = {},
) => {
  const n = Number(value) || 0;
  const num = n.toLocaleString("en-US", {
    minimumFractionDigits: fixed ? 2 : 0,
    maximumFractionDigits: 2,
  });
  const unit = lang === "ar" ? (short ? "ج.م" : "جنيه مصري") : "EGP";
  return `${num} ${unit}`;
};
export const productName = (p, lang) =>
  lang === "ar" && p?.nameAr ? p.nameAr : p?.name;
export const productDescription = (p, lang) =>
  lang === "ar" && p?.descriptionAr ? p.descriptionAr : p?.description;
