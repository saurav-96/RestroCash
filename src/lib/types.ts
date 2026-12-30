export interface City {
  id: number;
  name: string;
  slug: string;
  latitude: number;
  longitude: number;
  is_default: boolean;
  count?: number;
}

export interface BusinessCapabilities {
  menu: boolean;
  rooms: boolean;
  services: boolean;
  tableReservation: boolean;
  products: boolean;
}

export interface Business {
  id: number;
  owner_id: string | null;
  slug: string;
  name: string;
  description: string;
  business_type_slug: "restaurant" | "hotel-restaurant" | "shop" | "business";
  business_type_label: string;
  city: string;
  address: string;
  phone: string | null;
  latitude: number;
  longitude: number;
  image_url: string;
  cover_url: string | null;
  site_url: string | null;
  cuisines: string[];
  capabilities: BusinessCapabilities;
  is_featured_partner: boolean;
  is_open_now: boolean;
  has_offer: boolean;
  offer_badge: string | null;
  rating: number;
  review_count: number;
  price_from: number;
  opening_hours: string;
  is_demo: boolean;
  distanceKm?: number;
}

export interface MenuVariant {
  label: string;
  price: number;
}

export interface MenuItem {
  id: number;
  business_id: number;
  item_type: "food" | "product";
  category: string;
  name: string;
  description: string;
  image_url: string;
  price: number;
  original_price: number | null;
  discount_label: string | null;
  variants: MenuVariant[];
  is_veg: boolean;
  is_available: boolean;
  is_sponsored: boolean;
  is_popular: boolean;
  order_count: number;
  rating: number;
  stock_qty: number;
  business?: Pick<Business, "id" | "slug" | "name" | "city" | "rating" | "is_open_now">;
}

export interface Room {
  id: number;
  business_id: number;
  name: string;
  room_type: string;
  description: string;
  image_url: string;
  capacity: number;
  total_rooms: number;
  price_per_night: number;
  original_price: number | null;
  discount_label: string | null;
  amenities: string[];
  is_featured: boolean;
  is_available: boolean;
  business?: Pick<Business, "id" | "slug" | "name" | "city" | "address" | "rating">;
}

export interface DiningTable {
  id: number;
  business_id: number;
  table_number: string;
  floor_name: string;
  capacity: number;
  status: "available" | "occupied" | "reserved" | "billing";
  updated_at: string;
}

export interface OrderItem {
  id?: number;
  order_id?: number;
  menu_item_id: number | null;
  item_name: string;
  variant_label: string;
  quantity: number;
  unit_price: number;
  line_total: number;
  notes?: string;
}

export interface Order {
  id: number;
  order_number: string;
  business_id: number;
  customer_id: string | null;
  order_source: "marketplace" | "pos";
  order_type: "dine_in" | "delivery" | "pickup";
  table_id: number | null;
  customer_name: string;
  customer_phone: string;
  delivery_address: string;
  status: "pending" | "accepted" | "preparing" | "ready" | "served" | "completed" | "cancelled";
  kot_status: "pending" | "preparing" | "ready" | "served";
  payment_status: "unpaid" | "paid" | "refunded";
  payment_method: "cash" | "esewa" | "khalti" | "fonepay" | "card";
  subtotal: number;
  discount_amount: number;
  tax_amount: number;
  total_amount: number;
  notes: string;
  created_at: string;
  updated_at: string;
  order_items?: OrderItem[];
  business?: Pick<Business, "id" | "slug" | "name">;
  table?: Pick<DiningTable, "id" | "table_number" | "floor_name"> | null;
}

export interface RoomBooking {
  id: number;
  booking_code: string;
  business_id: number;
  room_id: number;
  customer_id: string | null;
  guest_name: string;
  guest_phone: string;
  guest_email: string;
  check_in: string;
  check_out: string;
  guests_count: number;
  nights: number;
  total_amount: number;
  status: "pending" | "confirmed" | "checked_in" | "checked_out" | "cancelled";
  special_requests: string;
  created_at: string;
  business?: Pick<Business, "id" | "slug" | "name">;
  room?: Pick<Room, "id" | "name" | "room_type" | "price_per_night">;
}

export interface TableReservation {
  id: number;
  business_id: number;
  table_id: number | null;
  customer_id: string | null;
  guest_name: string;
  guest_phone: string;
  party_size: number;
  reservation_date: string;
  reservation_time: string;
  status: "pending" | "confirmed" | "seated" | "cancelled";
  notes: string;
  created_at: string;
  business?: Pick<Business, "id" | "slug" | "name">;
}

export interface InventoryItem {
  id: number;
  business_id: number;
  name: string;
  sku: string;
  category: string;
  unit: string;
  current_stock: number;
  min_stock: number;
  unit_cost: number;
  supplier: string;
  updated_at: string;
}

export interface Review {
  id: number;
  business_id: number;
  user_id: string | null;
  author_name: string;
  rating: number;
  comment: string;
  created_at: string;
}

export interface CartEntry {
  key: string;
  businessId: number;
  businessSlug: string;
  businessName: string;
  menuItemId: number;
  itemType: "food" | "product";
  name: string;
  imageUrl: string;
  variantLabel: string;
  unitPrice: number;
  quantity: number;
}

export type WishlistItemType = "business" | "food" | "product" | "room";

export interface WishlistEntry {
  itemType: WishlistItemType;
  itemId: number;
  title: string;
  subtitle: string;
  imageUrl: string;
  price?: number;
  href: string;
}

export interface CompareEntry {
  key: string;
  itemType: "business" | "food" | "product" | "room";
  itemId: number;
  title: string;
  subtitle: string;
  imageUrl: string;
  price?: number;
  rating?: number;
  meta: Record<string, string>;
  href: string;
}
