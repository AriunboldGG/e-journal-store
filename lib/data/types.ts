export type Category = {
  id: string;
  name: string;
  slug: string;
  sort_order: number;
};

export type ProductImage = {
  url: string;
  alt: string;
};

export type ProductSpec = { label: string; value: string };

/** One colour and size, with its own count. */
export type ProductVariant = { color: string; size: string | null; stock: number };

export type Product = {
  id: string;
  name: string;
  slug: string;
  short_description: string;
  description: string;
  price: number;
  stock: number;
  /** Shop's own product code. */
  code: string;
  variants: ProductVariant[];
  category_id: string;
  category_slug: string;
  category_name: string;
  /** Empty means one size (bags, scarves). */
  sizes: string[];
  specs: ProductSpec[];
  is_featured: boolean;
  created_at: string;
  images: ProductImage[];
};

export type SortKey = "new" | "price-asc" | "price-desc";

export type ProductFilters = {
  q: string;
  category: string;
  min: number | null;
  max: number | null;
  inStock: boolean;
  sort: SortKey;
  page: number;
};

export type ProductPage = {
  items: Product[];
  total: number;
  page: number;
  pageCount: number;
};

export type OrderStatus = "pending" | "confirmed" | "delivering" | "completed" | "cancelled";
export type PaymentMethod = "qpay" | "bank_transfer" | "cash_on_delivery";
export type PaymentStatus = "unpaid" | "paid";

export type OrderItem = {
  product_id: string | null;
  product_name: string;
  size?: string | null;
  image?: string | null;
  unit_price: number;
  quantity: number;
};

export type Order = {
  id: string;
  order_number: string;
  status: OrderStatus;
  full_name: string;
  phone: string;
  district: string;
  address: string;
  note: string | null;
  payment_method: PaymentMethod;
  payment_status: PaymentStatus;
  subtotal: number;
  delivery_fee: number;
  total: number;
  created_at: string;
  items: OrderItem[];
};

export type StockState = "in" | "low" | "out";

export const LOW_STOCK_THRESHOLD = 5;

export function stockState(stock: number): StockState {
  if (stock <= 0) return "out";
  if (stock <= LOW_STOCK_THRESHOLD) return "low";
  return "in";
}

export const stockLabel: Record<StockState, string> = {
  in: "Бэлэн байгаа",
  low: "Цөөн үлдсэн",
  out: "Дууссан",
};

export const orderStatusLabel: Record<OrderStatus, string> = {
  pending: "Хүлээгдэж байна",
  confirmed: "Баталгаажсан",
  delivering: "Хүргэлтэнд гарсан",
  completed: "Хүргэгдсэн",
  cancelled: "Цуцлагдсан",
};

export const paymentLabel: Record<PaymentMethod, string> = {
  qpay: "QPay",
  bank_transfer: "Дансаар шилжүүлэх",
  cash_on_delivery: "Хүргэлтээр бэлнээр төлөх",
};

export const paymentStatusLabel: Record<PaymentStatus, string> = {
  unpaid: "Төлөгдөөгүй",
  paid: "Төлөгдсөн",
};
