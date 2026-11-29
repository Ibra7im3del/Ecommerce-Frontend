import React, { useContext, useEffect, useMemo, useState } from "react";
import { Loader2, Plus, Pencil, Trash2, X, Package, ClipboardList } from "lucide-react";
import API, { getApiError } from "../services/api";
import { ToastContext } from "../context/ToastContext";
import { formatPrice } from "../utils/format";

const inputClass =
  "w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-xl bg-white dark:bg-gray-900 text-gray-900 dark:text-white focus:outline-none focus:border-yellow-500";
const btnPrimary =
  "bg-yellow-300 hover:bg-yellow-400 text-slate-900 font-bold px-5 py-2 rounded-full transition-colors disabled:opacity-60";
const btnGhost =
  "border border-gray-300 dark:border-gray-600 text-gray-800 dark:text-gray-200 font-semibold px-5 py-2 rounded-full hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors";

const emptyForm = {
  name: "", nameAr: "", description: "", descriptionAr: "",
  price: "", stockQuantity: "", categoryId: "", pictureUrl: "",
};

const STATUSES = ["Pending", "PaymentReceived", "Processing", "Shipped", "Delivered", "Cancelled"];
const STATUS_LABELS = {
  Pending: ["قيد الانتظار", "Pending"],
  PaymentReceived: ["تم الدفع", "Payment received"],
  Processing: ["جاري التحضير", "Processing"],
  Shipped: ["تم الشحن", "Shipped"],
  Delivered: ["تم التسليم", "Delivered"],
  Cancelled: ["ملغي", "Cancelled"],
  AwaitingPayment: ["بانتظار الدفع", "Awaiting payment"],
  PaymentFailed: ["فشل الدفع", "Payment failed"],
};

function ProductsTab({ lang }) {
  const ar = lang === "ar";
  const { showToast } = useContext(ToastContext);
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [editing, setEditing] = useState(null); // null | "new" | product id
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    Promise.all([API.get("/products"), API.get("/categories")])
      .then(([p, c]) => {
        setProducts(p.data);
        setCategories(c.data);
      })
      .catch((err) => showToast(getApiError(err, ar ? "تعذر تحميل المنتجات" : "Failed to load products"), { type: "warning" }))
      .finally(() => setLoading(false));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const filtered = useMemo(() => {
    const term = search.trim().toLowerCase();
    return products.filter(
      (p) => !term || p.name?.toLowerCase().includes(term) || p.nameAr?.includes(search.trim())
    );
  }, [products, search]);

  const openNew = () => {
    setForm({ ...emptyForm, categoryId: categories[0]?.id ?? "" });
    setError("");
    setEditing("new");
  };

  const openEdit = (p) => {
    setForm({
      name: p.name || "", nameAr: p.nameAr || "",
      description: p.description || "", descriptionAr: p.descriptionAr || "",
      price: p.price, stockQuantity: p.stockQuantity,
      categoryId: p.categoryId ?? "", pictureUrl: p.pictureUrl || "",
    });
    setError("");
    setEditing(p.id);
  };

  const change = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const save = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError("");
    const payload = {
      name: form.name.trim(), nameAr: form.nameAr.trim(),
      description: form.description.trim(), descriptionAr: form.descriptionAr.trim(),
      price: Number(form.price), stockQuantity: Number(form.stockQuantity),
      categoryId: Number(form.categoryId), pictureUrl: form.pictureUrl.trim(),
    };
    try {
      if (editing === "new") {
        const res = await API.post("/products", payload);
        setProducts((prev) => [...prev, res.data]);
      } else {
        const res = await API.put(`/products/${editing}`, payload);
        setProducts((prev) => prev.map((p) => (p.id === editing ? res.data : p)));
      }
      showToast(ar ? "تم الحفظ" : "Saved");
      setEditing(null);
    } catch (err) {
      setError(getApiError(err, ar ? "تعذر الحفظ، راجع البيانات." : "Could not save. Check the data."));
    } finally {
      setSaving(false);
    }
  };

  const remove = async (p) => {
    if (!window.confirm(ar ? `حذف «${p.nameAr || p.name}» نهائياً؟` : `Delete "${p.name}" permanently?`)) return;
    try {
      await API.delete(`/products/${p.id}`);
      setProducts((prev) => prev.filter((x) => x.id !== p.id));
      showToast(ar ? "تم الحذف" : "Deleted");
    } catch (err) {
      showToast(getApiError(err, ar ? "تعذر الحذف" : "Could not delete"), { type: "warning" });
    }
  };

  if (loading) return <Loader2 className="w-8 h-8 mx-auto animate-spin text-yellow-500" />;

  return (
    <div>
      <div className="flex flex-wrap items-center gap-3 mb-4">
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder={ar ? "ابحث بالاسم..." : "Search by name..."}
          className={`${inputClass} sm:max-w-xs !rounded-full`}
        />
        <button onClick={openNew} className={`${btnPrimary} flex items-center gap-1.5 ms-auto`}>
          <Plus className="w-4 h-4" />
          {ar ? "منتج جديد" : "New product"}
        </button>
      </div>

      <div className="overflow-x-auto bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-2xl">
        <table className="w-full text-sm">
          <thead className="bg-gray-50 dark:bg-gray-900/50 text-gray-600 dark:text-gray-300">
            <tr className="text-start">
              <th className="p-3 text-start">#</th>
              <th className="p-3 text-start">{ar ? "المنتج" : "Product"}</th>
              <th className="p-3 text-start">{ar ? "التصنيف" : "Category"}</th>
              <th className="p-3 text-start">{ar ? "السعر" : "Price"}</th>
              <th className="p-3 text-start">{ar ? "المخزون" : "Stock"}</th>
              <th className="p-3" />
            </tr>
          </thead>
          <tbody>
            {filtered.map((p) => (
              <tr key={p.id} className="border-t border-gray-100 dark:border-gray-700">
                <td className="p-3 text-gray-500">{p.id}</td>
                <td className="p-3">
                  <div className="flex items-center gap-3">
                    <img src={p.pictureUrl} alt="" loading="lazy" className="w-10 h-10 rounded-lg object-cover bg-gray-200" />
                    <div>
                      <p className="font-semibold text-gray-900 dark:text-white">{p.name}</p>
                      <p className="text-xs text-gray-500">{p.nameAr || (ar ? "بدون اسم عربي" : "no Arabic name")}</p>
                    </div>
                  </div>
                </td>
                <td className="p-3 text-gray-700 dark:text-gray-300">{p.categoryName}</td>
                <td className="p-3 whitespace-nowrap">{formatPrice(p.price, lang, { fixed: true })}</td>
                <td className={`p-3 font-semibold ${p.stockQuantity < 1 ? "text-red-500" : ""}`}>{p.stockQuantity}</td>
                <td className="p-3">
                  <div className="flex gap-1 justify-end">
                    <button onClick={() => openEdit(p)} className="p-2 rounded-full hover:bg-yellow-100 dark:hover:bg-gray-700" title={ar ? "تعديل" : "Edit"}>
                      <Pencil className="w-4 h-4" />
                    </button>
                    <button onClick={() => remove(p)} className="p-2 rounded-full text-red-500 hover:bg-red-50 dark:hover:bg-red-950/30" title={ar ? "حذف" : "Delete"}>
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
            {filtered.length === 0 && (
              <tr><td colSpan={6} className="p-6 text-center text-gray-500">{ar ? "لا توجد منتجات" : "No products"}</td></tr>
            )}
          </tbody>
        </table>
      </div>

      {editing !== null && (
        <div className="fixed inset-0 z-[90] bg-black/50 flex items-center justify-center p-4">
          <form
            onSubmit={save}
            className="bg-white dark:bg-gray-800 rounded-2xl p-6 w-full max-w-2xl max-h-[90vh] overflow-y-auto space-y-4"
          >
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-bold text-gray-900 dark:text-white">
                {editing === "new" ? (ar ? "منتج جديد" : "New product") : ar ? "تعديل المنتج" : "Edit product"}
              </h2>
              <button type="button" onClick={() => setEditing(null)} className="p-2 rounded-full hover:bg-gray-100 dark:hover:bg-gray-700">
                <X className="w-5 h-5" />
              </button>
            </div>

            {error && <div className="p-3 text-sm bg-red-500/10 border border-red-500/20 text-red-600 rounded-xl">{error}</div>}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <input name="name" value={form.name} onChange={change} required placeholder="Name (English)" className={inputClass} />
              <input name="nameAr" value={form.nameAr} onChange={change} placeholder="الاسم بالعربي" className={inputClass} />
              <textarea name="description" value={form.description} onChange={change} rows={2} placeholder="Description (English)" className={inputClass} />
              <textarea name="descriptionAr" value={form.descriptionAr} onChange={change} rows={2} placeholder="الوصف بالعربي" className={inputClass} />
              <input name="price" type="number" step="0.01" min="0.1" max="100000" value={form.price} onChange={change} required placeholder={ar ? "السعر" : "Price"} className={inputClass} />
              <input name="stockQuantity" type="number" min="0" max="1000" value={form.stockQuantity} onChange={change} required placeholder={ar ? "المخزون" : "Stock"} className={inputClass} />
              <select name="categoryId" value={form.categoryId} onChange={change} required className={inputClass}>
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>{c.name}</option>
                ))}
              </select>
              <input name="pictureUrl" value={form.pictureUrl} onChange={change} placeholder={ar ? "رابط الصورة" : "Image URL"} className={inputClass} />
            </div>

            <div className="flex justify-end gap-3 pt-2">
              <button type="button" onClick={() => setEditing(null)} className={btnGhost}>{ar ? "إلغاء" : "Cancel"}</button>
              <button type="submit" disabled={saving} className={btnPrimary}>{saving ? "..." : ar ? "حفظ" : "Save"}</button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}

function OrdersTab({ lang }) {
  const ar = lang === "ar";
  const { showToast } = useContext(ToastContext);
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    API.get("/orders/all")
      .then((res) => setOrders(res.data))
      .catch((err) => showToast(getApiError(err, ar ? "تعذر تحميل الطلبات" : "Failed to load orders"), { type: "warning" }))
      .finally(() => setLoading(false));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const label = (s) => (STATUS_LABELS[s] ? STATUS_LABELS[s][ar ? 0 : 1] : s);

  const changeStatus = async (order, status) => {
    try {
      await API.put(`/orders/${order.id}/status`, { status });
      setOrders((prev) => prev.map((o) => (o.id === order.id ? { ...o, status } : o)));
      showToast(ar ? `طلب #${order.id}: ${label(status)}` : `Order #${order.id}: ${label(status)}`);
    } catch (err) {
      showToast(getApiError(err, ar ? "تعذر تغيير الحالة" : "Could not change status"), { type: "warning" });
    }
  };

  if (loading) return <Loader2 className="w-8 h-8 mx-auto animate-spin text-yellow-500" />;

  return (
    <div className="overflow-x-auto bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-2xl">
      <table className="w-full text-sm">
        <thead className="bg-gray-50 dark:bg-gray-900/50 text-gray-600 dark:text-gray-300">
          <tr>
            <th className="p-3 text-start">#</th>
            <th className="p-3 text-start">{ar ? "العميل" : "Customer"}</th>
            <th className="p-3 text-start">{ar ? "المنتجات" : "Items"}</th>
            <th className="p-3 text-start">{ar ? "الإجمالي" : "Total"}</th>
            <th className="p-3 text-start">{ar ? "الدفع" : "Payment"}</th>
            <th className="p-3 text-start">{ar ? "الحالة" : "Status"}</th>
          </tr>
        </thead>
        <tbody>
          {orders.map((o) => (
            <tr key={o.id} className="border-t border-gray-100 dark:border-gray-700 align-top">
              <td className="p-3 font-semibold">{o.id}</td>
              <td className="p-3">
                <p className="break-all">{o.buyerEmail}</p>
                <p className="text-xs text-gray-500" dir="ltr">{o.phoneNumber}</p>
                <p className="text-xs text-gray-500">
                  {[o.shipToAddress?.street, o.shipToAddress?.city].filter(Boolean).join(", ")}
                </p>
                <p className="text-xs text-gray-400">{new Date(o.orderDate).toLocaleDateString(ar ? "ar-EG" : "en-GB")}</p>
              </td>
              <td className="p-3 text-xs text-gray-600 dark:text-gray-300">
                {(o.items || []).map((i, idx) => (
                  <div key={idx}>{i.productName} × {i.quantity}</div>
                ))}
              </td>
              <td className="p-3 whitespace-nowrap font-semibold">{formatPrice(o.subtotal, lang, { fixed: true })}</td>
              <td className="p-3 whitespace-nowrap">
                {o.paymentMethod === "Card"
                  ? `${ar ? "بطاقة" : "Card"}${o.cardLast4 ? ` •••• ${o.cardLast4}` : ""}`
                  : ar ? "عند الاستلام" : "Cash"}
              </td>
              <td className="p-3">
                <select
                  value={o.status}
                  onChange={(e) => changeStatus(o, e.target.value)}
                  className="px-3 py-1.5 rounded-full border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-900 text-sm"
                >
                  {!STATUSES.includes(o.status) && <option value={o.status} disabled>{label(o.status)}</option>}
                  {STATUSES.map((s) => (
                    <option key={s} value={s}>{label(s)}</option>
                  ))}
                </select>
              </td>
            </tr>
          ))}
          {orders.length === 0 && (
            <tr><td colSpan={6} className="p-6 text-center text-gray-500">{ar ? "لا توجد طلبات" : "No orders"}</td></tr>
          )}
        </tbody>
      </table>
    </div>
  );
}

export default function Admin({ lang = "ar" }) {
  const ar = lang === "ar";
  const [tab, setTab] = useState("products");

  const tabClass = (id) =>
    `flex items-center gap-2 px-5 py-2.5 rounded-full text-sm font-semibold transition-colors ${
      tab === id
        ? "bg-yellow-300 text-slate-900"
        : "bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700"
    }`;

  return (
    <div className="container mx-auto px-4 py-8 max-w-6xl">
      <h1 className="text-3xl font-bold mb-6 text-gray-900 dark:text-white">
        {ar ? "لوحة التحكم" : "Admin panel"}
      </h1>

      <div className="flex gap-3 mb-6">
        <button onClick={() => setTab("products")} className={tabClass("products")}>
          <Package className="w-4 h-4" />
          {ar ? "المنتجات" : "Products"}
        </button>
        <button onClick={() => setTab("orders")} className={tabClass("orders")}>
          <ClipboardList className="w-4 h-4" />
          {ar ? "الطلبات" : "Orders"}
        </button>
      </div>

      {tab === "products" ? <ProductsTab lang={lang} /> : <OrdersTab lang={lang} />}
    </div>
  );
}