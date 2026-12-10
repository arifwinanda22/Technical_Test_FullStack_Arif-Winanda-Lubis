"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import AdminPanel from "@/components/AdminPanel";
import {
  API_BASE_URL,
  CartItem,
  DEFAULT_PRODUCTS,
  Order,
  Product,
  formatRupiah,
} from "@/types/minishop";

const CART_KEY = "minishop_cellin_cart";

export default function MiniShopPage() {
  const [view, setView] = useState<"catalog" | "admin">("catalog");

  const [products, setProducts] = useState<Product[]>(DEFAULT_PRODUCTS);
  const [isFallbackMode, setIsFallbackMode] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [keyword, setKeyword] = useState("");
  const [category, setCategory] = useState("Semua");
  const [activeProduct, setActiveProduct] = useState<Product | null>(null);

  const [cart, setCart] = useState<CartItem[]>([]);
  const [isCartReady, setIsCartReady] = useState(false);

  const [customerName, setCustomerName] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [orderNotes, setOrderNotes] = useState("");
  const [isSubmittingOrder, setIsSubmittingOrder] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [receipt, setReceipt] = useState<Order | null>(null);

  useEffect(() => {
    try {
      const rawCart = localStorage.getItem(CART_KEY);
      if (rawCart) {
        setCart(JSON.parse(rawCart));
      }
    } catch {
      localStorage.removeItem(CART_KEY);
    } finally {
      setIsCartReady(true);
    }
  }, []);

  useEffect(() => {
    if (!isCartReady) return;
    localStorage.setItem(CART_KEY, JSON.stringify(cart));
  }, [cart, isCartReady]);

  const filterLocalProducts = useCallback(
    (source: Product[]) => {
      return source.filter((item) => {
        const matchKeyword =
          !keyword.trim() ||
          item.name.toLowerCase().includes(keyword.trim().toLowerCase());
        const matchCategory =
          category === "Semua" || item.category === category;
        return matchKeyword && matchCategory;
      });
    },
    [keyword, category]
  );

  const loadProducts = useCallback(async () => {
    setIsLoading(true);
    try {
      const query = new URLSearchParams();
      if (keyword.trim()) query.set("search", keyword.trim());
      if (category !== "Semua") query.set("category", category);

      const response = await fetch(`${API_BASE_URL}/products?${query.toString()}`);
      if (!response.ok) throw new Error("API unavailable");

      const payload = await response.json();
      const items: Product[] = payload.data ?? [];
      setIsFallbackMode(false);
      setProducts(items);

      setCart((current) =>
        current
          .map((entry) => {
            const freshProduct = items.find((p) => p.id === entry.product.id);
            if (!freshProduct) return entry;
            return {
              product: freshProduct,
              quantity: Math.min(entry.quantity, freshProduct.stock),
            };
          })
          .filter((entry) => entry.quantity > 0)
      );
    } catch {
      setIsFallbackMode(true);
      setProducts((prev) => {
        const base = prev.length > 0 ? prev : DEFAULT_PRODUCTS;
        return filterLocalProducts(base);
      });
    } finally {
      setIsLoading(false);
    }
  }, [keyword, category, filterLocalProducts]);

  useEffect(() => {
    const debounce = setTimeout(loadProducts, 200);
    return () => clearTimeout(debounce);
  }, [loadProducts]);

  const categoryList = useMemo(() => {
    const defaults = [
      "Semua",
      "Nasi Box",
      "Healthy Menu",
      "Paket Rapat",
      "Prasmanan",
      "Snack & Dimsum",
    ];
    for (const item of DEFAULT_PRODUCTS) {
      if (!defaults.includes(item.category)) {
        defaults.push(item.category);
      }
    }
    return defaults;
  }, []);

  const handleAddToCart = (product: Product) => {
    if (product.stock <= 0) return;

    setCart((current) => {
      const found = current.find((entry) => entry.product.id === product.id);
      if (!found) {
        return [...current, { product, quantity: 1 }];
      }
      if (found.quantity >= product.stock) {
        return current;
      }
      return current.map((entry) =>
        entry.product.id === product.id
          ? { ...entry, product, quantity: entry.quantity + 1 }
          : entry
      );
    });
  };

  const handleChangeQty = (productId: number, nextQty: number) => {
    if (nextQty <= 0) {
      handleRemoveItem(productId);
      return;
    }

    setCart((current) =>
      current.map((entry) =>
        entry.product.id === productId
          ? { ...entry, quantity: Math.min(nextQty, entry.product.stock) }
          : entry
      )
    );
  };

  const handleRemoveItem = (productId: number) => {
    setCart((current) => current.filter((entry) => entry.product.id !== productId));
  };

  const totalAmount = useMemo(
    () => cart.reduce((acc, entry) => acc + entry.product.price * entry.quantity, 0),
    [cart]
  );

  const totalQty = useMemo(
    () => cart.reduce((acc, entry) => acc + entry.quantity, 0),
    [cart]
  );

  const submitCheckout = async (e: React.FormEvent) => {
    e.preventDefault();
    if (cart.length === 0) return;

    setIsSubmittingOrder(true);
    setErrorMessage(null);

    if (isFallbackMode) {
      const simulatedOrder: Order = {
        id: Date.now(),
        order_code: `INV-CELLIN-${new Date().toISOString().slice(0, 10).replace(/-/g, "")}-${Math.floor(1000 + Math.random() * 9000)}`,
        customer_name: customerName,
        customer_phone: customerPhone || null,
        notes: orderNotes || null,
        total_amount: totalAmount,
        status: "completed",
        created_at: new Date().toISOString(),
        items: cart.map((entry, idx) => ({
          id: idx + 1,
          product_id: entry.product.id,
          quantity: entry.quantity,
          unit_price: entry.product.price,
          subtotal: entry.product.price * entry.quantity,
          product: entry.product,
        })),
      };

      setProducts((prev) =>
        prev.map((p) => {
          const ordered = cart.find((c) => c.product.id === p.id);
          return ordered ? { ...p, stock: Math.max(0, p.stock - ordered.quantity) } : p;
        })
      );
      setReceipt(simulatedOrder);
      setCart([]);
      localStorage.removeItem(CART_KEY);
      setCustomerName("");
      setCustomerPhone("");
      setOrderNotes("");
      setIsSubmittingOrder(false);
      return;
    }

    try {
      const response = await fetch(`${API_BASE_URL}/checkout`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify({
          customer_name: customerName,
          customer_phone: customerPhone || null,
          notes: orderNotes || null,
          items: cart.map((entry) => ({
            product_id: entry.product.id,
            quantity: entry.quantity,
          })),
        }),
      });

      const payload = await response.json();
      if (!response.ok) {
        throw new Error(payload.message || "Checkout gagal, silakan cek kembali stok menu.");
      }

      setReceipt(payload.data);
      setCart([]);
      localStorage.removeItem(CART_KEY);
      setCustomerName("");
      setCustomerPhone("");
      setOrderNotes("");
      loadProducts();
    } catch (error: unknown) {
      setErrorMessage(error instanceof Error ? error.message : "Terjadi kesalahan sistem.");
    } finally {
      setIsSubmittingOrder(false);
    }
  };

  return (
    <div className="min-h-screen bg-stone-50 text-stone-800">
      <header className="sticky top-0 z-30 border-b border-stone-200 bg-white/95 backdrop-blur">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-4 py-4 sm:px-6">
          <div className="flex items-center gap-3">
            <img
              src="/images/Fried_Rice.jpg"
              alt="Cellin's Catering"
              className="h-10 w-10 rounded-full border border-amber-200 object-cover"
            />
            <div>
              <h1 className="text-lg font-extrabold tracking-tight text-stone-900">
                MiniShop <span className="text-amber-600">Cellin&apos;s Catering</span>
              </h1>
              <p className="text-xs text-stone-500">Daily Kitchen Quota &amp; Express Order</p>
            </div>
          </div>

          <nav className="flex items-center gap-2 rounded-xl bg-stone-100 p-1">
            <button
              onClick={() => setView("catalog")}
              className={`rounded-lg px-4 py-2 text-sm font-semibold transition ${
                view === "catalog"
                  ? "bg-white text-amber-700 shadow-sm"
                  : "text-stone-600 hover:text-stone-900"
              }`}
            >
              Katalog Menu ({totalQty})
            </button>
            <button
              onClick={() => setView("admin")}
              className={`rounded-lg px-4 py-2 text-sm font-semibold transition ${
                view === "admin"
                  ? "bg-white text-amber-700 shadow-sm"
                  : "text-stone-600 hover:text-stone-900"
              }`}
            >
              Admin Dashboard
            </button>
          </nav>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
        {view === "admin" ? (
          <AdminPanel products={products} onProductsChanged={loadProducts} />
        ) : (
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
            <section className="space-y-6 lg:col-span-8">
              <div className="space-y-4 rounded-2xl border border-stone-200 bg-white p-4 shadow-sm">
                <input
                  type="text"
                  value={keyword}
                  onChange={(e) => setKeyword(e.target.value)}
                  placeholder="Cari menu katering (contoh: Nasi Goreng, Bento, Dimsum)..."
                  className="w-full rounded-xl border border-stone-300 px-4 py-2.5 text-sm focus:border-amber-500 focus:outline-none"
                />

                <div className="flex flex-wrap gap-2">
                  {categoryList.map((cat) => (
                    <button
                      key={cat}
                      onClick={() => {
                        setCategory(cat);
                        if (isFallbackMode) {
                          setProducts(
                            DEFAULT_PRODUCTS.filter((p) => {
                              const matchCat = cat === "Semua" || p.category === cat;
                              const matchKey =
                                !keyword.trim() ||
                                p.name.toLowerCase().includes(keyword.trim().toLowerCase());
                              return matchCat && matchKey;
                            })
                          );
                        }
                      }}
                      className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                        category === cat
                          ? "bg-amber-600 text-white"
                          : "bg-stone-100 text-stone-600 hover:bg-stone-200"
                      }`}
                    >
                      {cat}
                    </button>
                  ))}
                </div>
              </div>

              {isLoading ? (
                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                  {[1, 2, 3, 4].map((item) => (
                    <div
                      key={item}
                      className="h-72 animate-pulse rounded-2xl border border-stone-200 bg-white"
                    />
                  ))}
                </div>
              ) : products.length === 0 ? (
                <div className="rounded-2xl border border-stone-200 bg-white p-12 text-center">
                  <p className="text-sm font-medium text-stone-600">
                    Menu tidak ditemukan untuk pencarian atau kategori tersebut.
                  </p>
                </div>
              ) : (
                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                  {products.map((product) => {
                    const cartEntry = cart.find((c) => c.product.id === product.id);
                    const outOfStock = product.stock === 0;
                    const reachedLimit = (cartEntry?.quantity ?? 0) >= product.stock;

                    return (
                      <article
                        key={product.id}
                        className="flex flex-col overflow-hidden rounded-2xl border border-stone-200 bg-white shadow-sm transition hover:shadow-md"
                      >
                        <div
                          onClick={() => setActiveProduct(product)}
                          className="relative h-44 w-full cursor-pointer overflow-hidden bg-stone-100"
                        >
                          <img
                            src={product.image_url}
                            alt={product.name}
                            className="h-full w-full object-cover transition duration-300 hover:scale-105"
                          />
                          <span className="absolute left-3 top-3 rounded-full bg-white/90 px-2.5 py-1 text-[11px] font-semibold text-stone-700 shadow-sm">
                            {product.category}
                          </span>
                          <span
                            className={`absolute right-3 top-3 rounded-full px-2.5 py-1 text-[11px] font-bold shadow-sm ${
                              outOfStock
                                ? "bg-red-600 text-white"
                                : product.stock < 5
                                ? "bg-amber-500 text-white"
                                : "bg-emerald-600 text-white"
                            }`}
                          >
                            {outOfStock ? "Habis" : `Tersisa ${product.stock} porsi`}
                          </span>
                        </div>

                        <div className="flex flex-1 flex-col justify-between p-4">
                          <div>
                            <h3
                              onClick={() => setActiveProduct(product)}
                              className="cursor-pointer text-base font-bold text-stone-900 hover:text-amber-700"
                            >
                              {product.name}
                            </h3>
                            <p className="mt-1 line-clamp-2 text-xs text-stone-500">
                              {product.description || "Menu katering harian segar dari dapur Cellin."}
                            </p>
                          </div>

                          <div className="mt-4 flex items-center justify-between gap-2 border-t border-stone-100 pt-3">
                            <div>
                              <p className="text-base font-extrabold text-amber-700">
                                {formatRupiah(product.price)}
                              </p>
                              <button
                                onClick={() => setActiveProduct(product)}
                                className="text-[11px] font-medium text-stone-400 underline hover:text-stone-700"
                              >
                                Lihat detail
                              </button>
                            </div>

                            <button
                              disabled={outOfStock || reachedLimit}
                              onClick={() => handleAddToCart(product)}
                              className="rounded-xl bg-amber-600 px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-amber-700 disabled:cursor-not-allowed disabled:bg-stone-300"
                            >
                              {outOfStock
                                ? "Stok Habis"
                                : reachedLimit
                                ? "Maks. Stok"
                                : cartEntry
                                ? `+ Tambah (${cartEntry.quantity})`
                                : "+ Keranjang"}
                            </button>
                          </div>
                        </div>
                      </article>
                    );
                  })}
                </div>
              )}
            </section>

            <aside className="lg:col-span-4">
              <div className="sticky top-24 space-y-5 rounded-2xl border border-stone-200 bg-white p-5 shadow-sm">
                <div className="flex items-center justify-between border-b border-stone-100 pb-3">
                  <h2 className="text-base font-bold text-stone-900">Keranjang Pesanan</h2>
                  <span className="rounded-full bg-amber-100 px-2.5 py-0.5 text-xs font-bold text-amber-800">
                    {totalQty} item
                  </span>
                </div>

                {cart.length === 0 ? (
                  <p className="py-6 text-center text-xs text-stone-500">
                    Keranjang masih kosong. Pilih menu katering di sebelah kiri.
                  </p>
                ) : (
                  <>
                    <div className="max-h-72 space-y-3 overflow-y-auto pr-1">
                      {cart.map(({ product, quantity }) => (
                        <div
                          key={product.id}
                          className="space-y-2 rounded-xl border border-stone-100 bg-stone-50 p-3"
                        >
                          <div className="flex items-start justify-between gap-2">
                            <div>
                              <p className="text-xs font-bold text-stone-800">{product.name}</p>
                              <p className="text-[11px] text-stone-500">
                                {formatRupiah(product.price)} / porsi (Stok: {product.stock})
                              </p>
                            </div>
                            <button
                              onClick={() => handleRemoveItem(product.id)}
                              className="text-xs text-red-500 hover:text-red-700"
                            >
                              Hapus
                            </button>
                          </div>

                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-2">
                              <button
                                onClick={() => handleChangeQty(product.id, quantity - 1)}
                                className="h-7 w-7 rounded-lg border border-stone-300 bg-white text-sm font-bold hover:bg-stone-100"
                              >
                                -
                              </button>
                              <span className="w-6 text-center text-xs font-bold">{quantity}</span>
                              <button
                                disabled={quantity >= product.stock}
                                onClick={() => handleChangeQty(product.id, quantity + 1)}
                                className="h-7 w-7 rounded-lg border border-stone-300 bg-white text-sm font-bold hover:bg-stone-100 disabled:opacity-40"
                              >
                                +
                              </button>
                            </div>

                            <p className="text-xs font-bold text-stone-800">
                              {formatRupiah(product.price * quantity)}
                            </p>
                          </div>
                        </div>
                      ))}
                    </div>

                    <div className="flex items-center justify-between border-t border-stone-200 pt-3">
                      <span className="text-sm font-semibold text-stone-600">Subtotal</span>
                      <span className="text-lg font-extrabold text-amber-700">
                        {formatRupiah(totalAmount)}
                      </span>
                    </div>

                    <form onSubmit={submitCheckout} className="space-y-3 border-t border-stone-100 pt-3">
                      {errorMessage && (
                        <div className="rounded-lg border border-red-200 bg-red-50 p-2.5 text-xs text-red-700">
                          {errorMessage}
                        </div>
                      )}

                      <div>
                        <label className="mb-1 block text-xs font-semibold text-stone-600">
                          Nama Pemesan *
                        </label>
                        <input
                          type="text"
                          required
                          value={customerName}
                          onChange={(e) => setCustomerName(e.target.value)}
                          placeholder="Nama lengkap pemesan"
                          className="w-full rounded-lg border border-stone-300 px-3 py-2 text-xs focus:border-amber-500 focus:outline-none"
                        />
                      </div>

                      <div>
                        <label className="mb-1 block text-xs font-semibold text-stone-600">
                          Nomor WhatsApp (Opsional)
                        </label>
                        <input
                          type="text"
                          value={customerPhone}
                          onChange={(e) => setCustomerPhone(e.target.value)}
                          placeholder="0812xxxxxxxx"
                          className="w-full rounded-lg border border-stone-300 px-3 py-2 text-xs focus:border-amber-500 focus:outline-none"
                        />
                      </div>

                      <div>
                        <label className="mb-1 block text-xs font-semibold text-stone-600">
                          Catatan Katering / Jam Antar
                        </label>
                        <textarea
                          rows={2}
                          value={orderNotes}
                          onChange={(e) => setOrderNotes(e.target.value)}
                          placeholder="Contoh: Sambal dipisah, antar pukul 11.30"
                          className="w-full rounded-lg border border-stone-300 px-3 py-2 text-xs focus:border-amber-500 focus:outline-none"
                        />
                      </div>

                      <button
                        type="submit"
                        disabled={isSubmittingOrder}
                        className="w-full rounded-xl bg-amber-600 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-amber-700 disabled:opacity-50"
                      >
                        {isSubmittingOrder ? "Memproses Pesanan..." : "Checkout Sekarang"}
                      </button>
                    </form>
                  </>
                )}
              </div>
            </aside>
          </div>
        )}
      </main>

      {activeProduct && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-md overflow-hidden rounded-2xl bg-white shadow-xl">
            <img
              src={activeProduct.image_url}
              alt={activeProduct.name}
              className="h-56 w-full object-cover"
            />
            <div className="space-y-4 p-6">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <span className="rounded-full bg-amber-100 px-2.5 py-0.5 text-xs font-semibold text-amber-800">
                    {activeProduct.category}
                  </span>
                  <h3 className="mt-2 text-xl font-bold text-stone-900">{activeProduct.name}</h3>
                </div>
                <button
                  onClick={() => setActiveProduct(null)}
                  className="rounded-lg px-2 py-1 text-stone-400 hover:bg-stone-100 hover:text-stone-700"
                >
                  ✕
                </button>
              </div>

              <p className="text-sm text-stone-600">
                {activeProduct.description || "Menu katering spesial buatan dapur Cellin's Catering."}
              </p>

              <div className="flex items-center justify-between rounded-xl bg-stone-50 p-3">
                <div>
                  <p className="text-xs text-stone-500">Harga per porsi</p>
                  <p className="text-lg font-extrabold text-amber-700">
                    {formatRupiah(activeProduct.price)}
                  </p>
                </div>
                <div className="text-right">
                  <p className="text-xs text-stone-500">Kuota Tersedia</p>
                  <p className="text-sm font-bold text-stone-800">{activeProduct.stock} porsi</p>
                </div>
              </div>

              <button
                disabled={activeProduct.stock === 0}
                onClick={() => {
                  handleAddToCart(activeProduct);
                  setActiveProduct(null);
                }}
                className="w-full rounded-xl bg-amber-600 py-3 text-sm font-bold text-white hover:bg-amber-700 disabled:bg-stone-300"
              >
                {activeProduct.stock === 0 ? "Stok Habis" : "+ Tambah ke Keranjang"}
              </button>
            </div>
          </div>
        </div>
      )}

      {receipt && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-md space-y-4 rounded-2xl bg-white p-6 shadow-xl">
            <div className="text-center">
              <div className="mx-auto mb-2 flex h-12 w-12 items-center justify-center rounded-full bg-emerald-100 text-xl font-bold text-emerald-700">
                ✓
              </div>
              <h3 className="text-xl font-extrabold text-stone-900">Order Berhasil!</h3>
              <p className="mt-1 font-mono text-xs font-bold text-amber-700">
                {receipt.order_code}
              </p>
            </div>

            <div className="space-y-2 rounded-xl border border-stone-200 bg-stone-50 p-4 text-sm">
              <p>
                <span className="text-stone-500">Pemesan:</span>{" "}
                <span className="font-semibold">{receipt.customer_name}</span>
              </p>
              {receipt.notes && (
                <p>
                  <span className="text-stone-500">Catatan:</span> {receipt.notes}
                </p>
              )}
              <div className="space-y-1 border-t border-stone-200 pt-2">
                {receipt.items.map((item) => (
                  <div key={item.id} className="flex justify-between text-xs">
                    <span>
                      {item.product?.name} × {item.quantity}
                    </span>
                    <span className="font-semibold">{formatRupiah(item.subtotal)}</span>
                  </div>
                ))}
              </div>
              <div className="flex justify-between border-t border-stone-200 pt-2 font-bold text-amber-700">
                <span>Total Dibayar</span>
                <span>{formatRupiah(receipt.total_amount)}</span>
              </div>
            </div>

            <button
              onClick={() => setReceipt(null)}
              className="w-full rounded-xl bg-stone-900 py-2.5 text-sm font-semibold text-white hover:bg-stone-800"
            >
              Tutup &amp; Kembali ke Katalog
            </button>
          </div>
        </div>
      )}
    </div>
  );
}