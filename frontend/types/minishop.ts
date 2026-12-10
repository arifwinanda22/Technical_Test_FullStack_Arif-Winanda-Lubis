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

export const DEFAULT_PRODUCTS: Product[] = [
  {
    id: 1,
    name: "Paket Nasi Goreng Spesial Cellin",
    category: "Nasi Box",
    price: 32000,
    stock: 25,
    description: "Nasi goreng bumbu rempah khas dengan ayam suwir, telur mata sapi, acar segar, dan kerupuk udang.",
    image_url: "/images/Fried_Rice.jpg",
  },
  {
    id: 2,
    name: "Bento Ayam Teriyaki & Salad",
    category: "Nasi Box",
    price: 38000,
    stock: 18,
    description: "Nasi putih hangat dengan potongan ayam panggang saus teriyaki wijen dan salad sayuran segar.",
    image_url: "/images/Meal2.jpg",
  },
  {
    id: 3,
    name: "Paket Healthy Bowl Sayur & Protein",
    category: "Healthy Menu",
    price: 42000,
    stock: 12,
    description: "Menu seimbang rendah kalori berisi tumis sayuran organik, dada ayam panggang, dan saus wijen sangrai.",
    image_url: "/images/Meal3.jpg",
  },
  {
    id: 4,
    name: "Paket Katering Rapat Eksekutif",
    category: "Paket Rapat",
    price: 55000,
    stock: 15,
    description: "Paket lengkap untuk acara kantor: menu utama, lauk pendamping, tumis buncis, buah potong, dan air mineral.",
    image_url: "/images/Meal5.jpg",
  },
  {
    id: 5,
    name: "Platter Spesial Acara Keluarga (5 Porsi)",
    category: "Prasmanan",
    price: 185000,
    stock: 4,
    description: "Sajian porsi besar untuk 5 orang lengkap dengan lauk utama pilihan, sambal khas, dan pelengkap hangat.",
    image_url: "/images/Meal8.jpg",
  },
  {
    id: 6,
    name: "Tumis Sayuran Organik Segar",
    category: "Healthy Menu",
    price: 24000,
    stock: 20,
    description: "Pilihan sayur mayur segar harian yang ditumis ringan dengan bawang putih dan minyak zaitun.",
    image_url: "/images/vegetables.jpg",
  },
  {
    id: 7,
    name: "Dimsum Goreng Keju Lumer (Isi 6)",
    category: "Snack & Dimsum",
    price: 28000,
    stock: 3,
    description: "Signature snack dimsum ayam udang renyah di luar dengan isian keju mozzarella lumer dan saus cocol.",
    image_url: "/images/DimsumKejuLumer.jpeg",
  },
  {
    id: 8,
    name: "Paket Nasi Liwet Komplit Harian",
    category: "Nasi Box",
    price: 36000,
    stock: 0,
    description: "Nasi liwet gurih daun salam dengan ayam goreng lengkuas, tahu tempe bacem, dan sambal terasi.",
    image_url: "/images/Meal2.jpg",
  },
];