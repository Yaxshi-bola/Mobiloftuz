// Type system for MOBILOFT — dual schema (primary/fallback) for resilience

export type OrderStatus =
  | 'received' // Qabul qilindi
  | 'diagnosing' // Tashxis qilinmoqda
  | 'awaiting_parts' // Ehtiyot qism kutilmoqda
  | 'repairing' // Ta'mirlanmoqda
  | 'testing' // Sinovdan o'tmoqda
  | 'ready'; // Tayyor

export const STATUS_FLOW: OrderStatus[] = [
  'received',
  'diagnosing',
  'awaiting_parts',
  'repairing',
  'testing',
  'ready',
];

export const STATUS_LABELS_UZ: Record<OrderStatus, string> = {
  received: 'Qabul qilindi',
  diagnosing: 'Tashxis qilinmoqda',
  awaiting_parts: 'Ehtiyot qism kutilmoqda',
  repairing: "Ta'mirlanmoqda",
  testing: "Sinovdan o'tmoqda",
  ready: 'Tayyor',
};

export interface Order {
  id: string;
  // primary schema
  device?: string | null;
  owner?: string | null;
  order_id?: string | null;
  status?: OrderStatus | string | null;
  phone?: string | null;
  notes?: string | null;
  created_at?: string | null;
  // fallback schema
  model?: string | null;
  customer_name?: string | null;
  updated_at?: string | null;
}

export interface Promotion {
  id: string;
  title: string;
  description: string;
  image_url?: string | null;
  active: boolean;
  created_at?: string | null;
}

export interface OrderPatch {
  status?: OrderStatus;
  device?: string;
  owner?: string;
  phone?: string;
  notes?: string;
}

export type DockTab = 'home' | 'search' | 'contact' | 'admin';

export interface ContactInfo {
  address: string;
  phone: string;
  hours: string;
  map_lat: number;
  map_lng: number;
}
