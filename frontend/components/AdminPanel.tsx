"use client";

import React, { useEffect, useState } from "react";
import { API_BASE_URL, Order, Product, formatRupiah } from "@/types/minishop";

interface AdminPanelProps {
  products: Product[];
  onProductsChanged: () => void;
}

const CATEGORIES = ["Nasi Box", "Healthy Menu", "Paket Rapat", "Prasmanan", "Snack & Dimsum", "Minuman"];
const PRESET_IMAGES = [
  "/images/Fried_Rice.jpg",
  "/images/Meal2.jpg",
  "/images/Meal3.jpg",
  "/images/Meal5.jpg",
  "/images/Meal8.jpg",
  "/images/vegetables.jpg",
  "/images/EatIllustration.jpg",
  "/images/DimsumKejuLumer.jpeg",
];

export default function AdminPanel({ products, onProductsChanged }: AdminPanelProps) {
  const [subTab, setSubTab] = useState<"products" | "orders">("products");
  const [orders, setOrders] = useState<Order[]>([]);
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [loadingOrders, setLoadingOrders] = useState(false);

  // Form state untuk Tambah / Edit Produk
  const [editingId, setEditingId] = useState<number | null>(null);
  const [form, setForm] = useState({
    name: "",
    category: "Nasi Box",
    price: "",
    stock: "",
    description: "",
    image_url: "/images/Fried_Rice.jpg",
  });
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);

  const fetchOrders = async () => {
    setLoadingOrders(true);
    try {
      const res = await fetch(`${API_BASE_URL}/orders`);
      const json = await res.json();
      setOrders(json.data || []);
    } catch (err) {
      console.error("Gagal memuat orders:", err);
    } finally {
      setLoadingOrders(false);
    }
  };

  useEffect(() => {
    if (subTab === "orders") {
      fetchOrders();
    }
  }, [subTab]);

  const resetForm = () => {
    setEditingId(null);
    setForm({
      name: "",
      category: "Nasi Box",
      price: "",
      stock: "",
      description: "",
      image_url: "/images/Fried_Rice.jpg",
    });
  };

  const handleEditClick = (product: Product) => {
    setEditingId(product.id);
    setForm({
      name: product.name,
      category: product.category,
      price: String(product.price),
      stock: String(product.stock),
      description: product.description || "",
      image_url: product.image_url,
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setFeedback(null);

    const url = editingId ? `${API_BASE_URL}/products/${editingId}` : `${API_BASE_URL}/products`;
    const method = editingId ? "PUT" : "POST";

    try {
      const res = await fetch(url, {
        method,
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify({
          ...form,
          price: Number(form.price),
          stock: Number(form.stock),
        }),
      });

      const json = await res.json();
      if (!res.ok) {
        throw new Error(json.message || "Validasi gagal.");
      }

      setFeedback(editingId ? "Menu berhasil diperbarui." : "Menu baru berhasil ditambahkan.");
      resetForm();
      onProductsChanged();
    } catch (err: unknown) {
      setFeedback(err instanceof Error ? err.message : "Terjadi kesalahan.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id: number, name: string) => {
    if (!confirm(`Hapus menu "${name}"?`)) return;
    try {
      const res = await fetch(`${API_BASE_URL}/products/${id}`, {
        method: "DELETE",
        headers: { Accept: "application/json" },
      });
      if (res.ok) {
        onProductsChanged();
      } else {
        alert("Menu gagal dihapus (kemungkinan sudah tercatat di riwayat order).");
      }
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="space-y-6">
      {/* Sub-navigasi Admin */}
      <div className="flex gap-3 border-b border-stone-200 pb-3">
        <button
          onClick={() => setSubTab("products")}
          className={`rounded-lg px-4 py-2 text-sm font-medium transition ${
            subTab === "products"
              ? "bg-amber-600 text-white"
              : "bg-white text-stone-700 hover:bg-stone-100"
          }`}
        >
          Kelola Menu ({products.length})
        </button>
        <button
          onClick={() => setSubTab("orders")}
          className={`rounded-lg px-4 py-2 text-sm font-medium transition ${
            subTab === "orders"
              ? "bg-amber-600 text-white"
              : "bg-white text-stone-700 hover:bg-stone-100"
          }`}
        >
          Daftar Pesanan Masuk
        </button>
      </div>

      {subTab === "products" ? (
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
          {/* Form Tambah / Edit Produk */}
          <form
            onSubmit={handleSubmit}
            className="h-fit space-y-4 rounded-2xl border border-stone-200 bg-white p-6 shadow-sm"
          >
            <h2 className="text-lg font-bold text-stone-800">
              {editingId ? `Edit Menu #${editingId}` : "Tambah Menu Katering"}
            </h2>

            {feedback && (
              <div className="rounded-lg bg-amber-50 p-3 text-sm text-amber-800 border border-amber-200">
                {feedback}
              </div>
            )}

            <div>
              <label className="mb-1 block text-xs font-semibold text-stone-600">Nama Menu *</label>
              <input
                type="text"
                required
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                placeholder="Contoh: Nasi Box Ayam Bakar Madu"
                className="w-full rounded-lg border border-stone-300 px-3 py-2 text-sm focus:border-amber-500 focus:outline-none"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="mb-1 block text-xs font-semibold text-stone-600">Kategori *</label>
                <select
                  value={form.category}
                  onChange={(e) => setForm({ ...form, category: e.target.value })}
                  className="w-full rounded-lg border border-stone-300 px-3 py-2 text-sm focus:border-amber-500 focus:outline-none"
                >
                  {CATEGORIES.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-stone-600">Kuota Porsi (Stok) *</label>
                <input
                  type="number"
                  min={0}
                  required
                  value={form.stock}
                  onChange={(e) => setForm({ ...form, stock: e.target.value })}
                  placeholder="20"
                  className="w-full rounded-lg border border-stone-300 px-3 py-2 text-sm focus:border-amber-500 focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-stone-600">Harga (Rp) *</label>
              <input
                type="number"
                min={0}
                required
                value={form.price}
                onChange={(e) => setForm({ ...form, price: e.target.value })}
                placeholder="35000"
                className="w-full rounded-lg border border-stone-300 px-3 py-2 text-sm focus:border-amber-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-stone-600">Gambar Menu (URL / Aset Lokal) *</label>
              <input
                type="text"
                required
                value={form.image_url}
                onChange={(e) => setForm({ ...form, image_url: e.target.value })}
                className="w-full rounded-lg border border-stone-300 px-3 py-2 text-sm focus:border-amber-500 focus:outline-none"
              />
              <div className="mt-1.5 flex flex-wrap gap-1.5">
                {PRESET_IMAGES.map((img) => (
                  <button
                    key={img}
                    type="button"
                    onClick={() => setForm({ ...form, image_url: img })}
                    className="rounded bg-stone-100 px-2 py-0.5 text-[11px] text-stone-600 hover:bg-amber-100"
                  >
                    {img.replace("/images/", "")}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-stone-600">Deskripsi Singkat</label>
              <textarea
                rows={3}
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
                placeholder="Komposisi lauk, porsi, atau keterangan alergi..."
                className="w-full rounded-lg border border-stone-300 px-3 py-2 text-sm focus:border-amber-500 focus:outline-none"
              />
            </div>

            <div className="flex gap-2 pt-2">
              <button
                type="submit"
                disabled={submitting}
                className="flex-1 rounded-lg bg-amber-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-amber-700 disabled:opacity-50"
              >
                {submitting ? "Menyimpan..." : editingId ? "Simpan Perubahan" : "Tambah Menu"}
              </button>
              {editingId && (
                <button
                  type="button"
                  onClick={resetForm}
                  className="rounded-lg border border-stone-300 px-4 py-2.5 text-sm text-stone-600 hover:bg-stone-100"
                >
                  Batal
                </button>
              )}
            </div>
          </form>

          {/* Tabel Daftar Produk */}
          <div className="overflow-hidden rounded-2xl border border-stone-200 bg-white shadow-sm lg:col-span-2">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-stone-200 bg-stone-50 text-xs uppercase text-stone-500">
                  <tr>
                    <th className="px-4 py-3">Menu</th>
                    <th className="px-4 py-3">Kategori</th>
                    <th className="px-4 py-3">Harga</th>
                    <th className="px-4 py-3">Stok</th>
                    <th className="px-4 py-3 text-right">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-stone-100">
                  {products.map((product) => (
                    <tr key={product.id} className="hover:bg-stone-50/70">
                      <td className="px-4 py-3 font-medium text-stone-800">{product.name}</td>
                      <td className="px-4 py-3 text-stone-600">{product.category}</td>
                      <td className="px-4 py-3 font-medium text-stone-800">{formatRupiah(product.price)}</td>
                      <td className="px-4 py-3">
                        <span
                          className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                            product.stock === 0
                              ? "bg-red-100 text-red-700"
                              : product.stock < 5
                              ? "bg-amber-100 text-amber-800"
                              : "bg-emerald-100 text-emerald-700"
                          }`}
                        >
                          {product.stock} porsi
                        </span>
                      </td>
                      <td className="px-4 py-3 text-right space-x-2">
                        <button
                          onClick={() => handleEditClick(product)}
                          className="rounded bg-stone-100 px-2.5 py-1 text-xs font-medium text-stone-700 hover:bg-amber-100 hover:text-amber-800"
                        >
                          Edit
                        </button>
                        <button
                          onClick={() => handleDelete(product.id, product.name)}
                          className="rounded bg-red-50 px-2.5 py-1 text-xs font-medium text-red-600 hover:bg-red-100"
                        >
                          Hapus
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      ) : (
        /* Daftar Order & Detail Order */
        <div className="rounded-2xl border border-stone-200 bg-white p-6 shadow-sm">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-lg font-bold text-stone-800">Riwayat Pesanan Masuk</h2>
            <button
              onClick={fetchOrders}
              className="rounded-lg border border-stone-300 px-3 py-1.5 text-xs font-medium text-stone-600 hover:bg-stone-50"
            >
              Refresh Data
            </button>
          </div>

          {loadingOrders ? (
            <p className="py-8 text-center text-sm text-stone-500">Memuat daftar pesanan...</p>
          ) : orders.length === 0 ? (
            <p className="py-8 text-center text-sm text-stone-500">Belum ada pesanan yang masuk.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-stone-200 bg-stone-50 text-xs uppercase text-stone-500">
                  <tr>
                    <th className="px-4 py-3">Kode Invoice</th>
                    <th className="px-4 py-3">Pemesan</th>
                    <th className="px-4 py-3">Total</th>
                    <th className="px-4 py-3">Waktu</th>
                    <th className="px-4 py-3 text-right">Detail</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-stone-100">
                  {orders.map((order) => (
                    <tr key={order.id} className="hover:bg-stone-50">
                      <td className="px-4 py-3 font-mono text-xs font-semibold text-amber-700">
                        {order.order_code}
                      </td>
                      <td className="px-4 py-3">
                        <div className="font-medium text-stone-800">{order.customer_name}</div>
                        {order.customer_phone && (
                          <div className="text-xs text-stone-500">{order.customer_phone}</div>
                        )}
                      </td>
                      <td className="px-4 py-3 font-semibold text-stone-800">
                        {formatRupiah(order.total_amount)}
                      </td>
                      <td className="px-4 py-3 text-xs text-stone-500">
                        {new Date(order.created_at).toLocaleString("id-ID")}
                      </td>
                      <td className="px-4 py-3 text-right">
                        <button
                          onClick={() => setSelectedOrder(order)}
                          className="rounded-lg bg-amber-50 px-3 py-1.5 text-xs font-semibold text-amber-700 hover:bg-amber-100"
                        >
                          Lihat Rincian
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {/* Modal Detail Order */}
          {selectedOrder && (
            <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
              <div className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-xl">
                <div className="flex items-start justify-between border-b border-stone-200 pb-3">
                  <div>
                    <span className="font-mono text-xs font-bold text-amber-700">
                      {selectedOrder.order_code}
                    </span>
                    <h3 className="text-lg font-bold text-stone-800">
                      Pesanan: {selectedOrder.customer_name}
                    </h3>
                  </div>
                  <button
                    onClick={() => setSelectedOrder(null)}
                    className="rounded-lg px-2 py-1 text-stone-400 hover:bg-stone-100 hover:text-stone-700"
                  >
                    ✕
                  </button>
                </div>

                <div className="my-4 space-y-2 text-sm">
                  <p className="text-stone-600">
                    <span className="font-semibold">No. HP/WA:</span>{" "}
                    {selectedOrder.customer_phone || "-"}
                  </p>
                  <p className="text-stone-600">
                    <span className="font-semibold">Catatan Katering:</span>{" "}
                    {selectedOrder.notes || "Tidak ada catatan khusus"}
                  </p>
                </div>

                <div className="divide-y divide-stone-100 rounded-xl border border-stone-200 bg-stone-50 p-3">
                  {selectedOrder.items.map((item) => (
                    <div key={item.id} className="flex justify-between py-2 text-sm">
                      <div>
                        <p className="font-medium text-stone-800">
                          {item.product?.name || `Menu #${item.product_id}`}
                        </p>
                        <p className="text-xs text-stone-500">
                          {item.quantity} porsi × {formatRupiah(item.unit_price)}
                        </p>
                      </div>
                      <p className="font-semibold text-stone-800">{formatRupiah(item.subtotal)}</p>
                    </div>
                  ))}
                </div>

                <div className="mt-4 flex items-center justify-between border-t border-stone-200 pt-3">
                  <span className="text-sm font-semibold text-stone-600">Total Pembayaran</span>
                  <span className="text-lg font-bold text-amber-700">
                    {formatRupiah(selectedOrder.total_amount)}
                  </span>
                </div>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}