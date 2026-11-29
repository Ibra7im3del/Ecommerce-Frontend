import {
  Grid, Shirt, Laptop, Smartphone, Home, Dumbbell, Tag, Sparkles,
  BookOpen, Footprints, Gamepad2, ShoppingBasket, Watch,
} from "lucide-react";

// أيقونة وترجمة عربي للتصنيفات المعروفة. أي تصنيف جديد بيظهر باسمه من الداتابيز.
export const categoryMeta = (name = "") => {
  const n = name.toLowerCase();
  if (n.includes("cloth")) return { icon: Shirt, ar: "الملابس" };
  if (n.includes("laptop") || n.includes("tech")) return { icon: Laptop, ar: "إلكترونيات" };
  if (n.includes("mobile") || n.includes("phone")) return { icon: Smartphone, ar: "موبايلات" };
  if (n.includes("home")) return { icon: Home, ar: "أدوات منزلية" };
  if (n.includes("sport")) return { icon: Dumbbell, ar: "رياضة" };
  if (n.includes("beauty") || n.includes("personal care")) return { icon: Sparkles, ar: "الجمال والعناية الشخصية" };
  if (n.includes("book") || n.includes("stationery")) return { icon: BookOpen, ar: "الكتب والقرطاسية" };
  if (n.includes("shoe") || n.includes("footwear")) return { icon: Footprints, ar: "الأحذية" };
  if (n.includes("toy") || n.includes("game")) return { icon: Gamepad2, ar: "الألعاب" };
  if (n.includes("grocer") || n.includes("food")) return { icon: ShoppingBasket, ar: "البقالة والأغذية" };
  if (n.includes("accessor") || n.includes("watch") || n.includes("jewel")) return { icon: Watch, ar: "الإكسسوارات" };
  if (n.includes("furniture")) return { icon: Home, ar: "الأثاث" };
  if (n.includes("kitchen")) return { icon: Home, ar: "المطبخ" };
  if (n.includes("health")) return { icon: Sparkles, ar: "الصحة" };
  if (n.includes("auto") || n.includes("car")) return { icon: Tag, ar: "السيارات" };
  return { icon: Tag, ar: name };
};

export const categoryLabel = (name, lang) =>
  lang === "ar" ? categoryMeta(name).ar : name;

export const AllIcon = Grid;
