export interface Product {
  id: number;
  name: string;
  category: string;
  price: number;
  stock: number;
  description: string | null;
  image_url: string;
}

export interface CartItem {
  product: Product;
  quantity: number;
}

export interface OrderItem {
  id: number;
  product_id: number;
  quantity: number;
  unit_price: number;
  subtotal: number;
  product?: Product;
}

export interface Order {
  id: number;
  order_code: string;
  customer_name: string;
  customer_phone: string | null;
  notes: string | null;
  total_amount: number;
  status: string;
  created_at: string;
  items: OrderItem[];
}

export const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:8000/api";

export function formatRupiah(amount: number): string {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(amount);
}