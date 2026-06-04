import { create } from 'zustand';
import type { Order, OrderPatch, OrderStatus, Promotion, DockTab } from '../types';
import * as api from '../lib/supabase';

interface AppState {
  booted: boolean;
  bootComplete: boolean;
  online: boolean;
  searchOpen: boolean;
  searchQuery: string;
  authOpen: boolean;
  authPassed: boolean;
  adminOpen: boolean;
  activeTab: DockTab;

  orders: Order[];
  ordersLoading: boolean;
  promotions: Promotion[];
  promotionsLoading: boolean;

  toasts: { id: string; text: string; tone: 'info' | 'success' | 'error' }[];

  setBoot: (b: boolean) => void;
  setBootComplete: (b: boolean) => void;
  setOnline: (b: boolean) => void;
  openSearch: (open: boolean) => void;
  setSearchQuery: (q: string) => void;
  openAuth: (open: boolean) => void;
  setAuthPassed: (b: boolean) => void;
  openAdmin: (open: boolean) => void;
  setActiveTab: (t: DockTab) => void;
  pushToast: (text: string, tone?: 'info' | 'success' | 'error') => void;
  dismissToast: (id: string) => void;

  loadOrders: () => Promise<void>;
  loadPromotions: () => Promise<void>;
  updateStatus: (id: string, status: OrderStatus) => Promise<void>;
  patchOrder: (id: string, patch: OrderPatch) => Promise<void>;
  deleteOrder: (id: string) => Promise<void>;
  createOrder: (o: Partial<Order>) => Promise<Order>;

  loadAdminPromotions: () => Promise<Promotion[]>;
  createPromotion: (p: Partial<Promotion>) => Promise<void>;
  updatePromotion: (id: string, p: Partial<Promotion>) => Promise<void>;
  deletePromotion: (id: string) => Promise<void>;
}

export const useApp = create<AppState>((set, get) => ({
  booted: false,
  bootComplete: false,
  online: typeof navigator !== 'undefined' ? navigator.onLine : true,
  searchOpen: false,
  searchQuery: '',
  authOpen: false,
  authPassed: false,
  adminOpen: false,
  activeTab: 'home',
  orders: [],
  ordersLoading: false,
  promotions: [],
  promotionsLoading: false,
  toasts: [],

  setBoot: (b) => set({ booted: b }),
  setBootComplete: (b) => set({ bootComplete: b }),
  setOnline: (b) => set({ online: b }),
  openSearch: (open) => set({ searchOpen: open }),
  setSearchQuery: (q) => set({ searchQuery: q }),
  openAuth: (open) => set({ authOpen: open }),
  setAuthPassed: (b) => set({ authPassed: b }),
  openAdmin: (open) => set({ adminOpen: open }),
  setActiveTab: (t) => set({ activeTab: t }),
  pushToast: (text, tone = 'info') => {
    const id = Math.random().toString(36).slice(2);
    set({ toasts: [...get().toasts, { id, text, tone }] });
    setTimeout(() => {
      set({ toasts: get().toasts.filter((t) => t.id !== id) });
    }, 2400);
  },
  dismissToast: (id) => set({ toasts: get().toasts.filter((t) => t.id !== id) }),

  loadOrders: async () => {
    set({ ordersLoading: true });
    try {
      const data = await api.fetchOrders();
      set({ orders: data });
    } finally {
      set({ ordersLoading: false });
    }
  },
  loadPromotions: async () => {
    set({ promotionsLoading: true });
    try {
      const data = await api.fetchPromotions();
      set({ promotions: data });
    } finally {
      set({ promotionsLoading: false });
    }
  },
  updateStatus: async (id, status) => {
    // optimistic
    set({
      orders: get().orders.map((o) => (o.id === id ? { ...o, status } : o)),
    });
    try {
      await api.updateOrderStatus(id, status);
    } catch {
      get().pushToast('Tarmoq xatosi — keyinroq sinab koʻring', 'error');
    }
  },
  patchOrder: async (id, patch) => {
    const before = get().orders;
    set({
      orders: before.map((o) => (o.id === id ? { ...o, ...patch } : o)),
    });
    try {
      await api.patchOrder(id, patch);
    } catch {
      set({ orders: before });
      get().pushToast('Saqlanmadi', 'error');
    }
  },
  deleteOrder: async (id) => {
    const before = get().orders;
    set({ orders: before.filter((o) => o.id !== id) });
    try {
      await api.deleteOrder(id);
      get().pushToast("O'chirildi", 'success');
    } catch {
      set({ orders: before });
      get().pushToast("O'chirilmadi", 'error');
    }
  },
  createOrder: async (o) => {
    try {
      const created = await api.createOrder(o);
      set({ orders: [created, ...get().orders] });
      get().pushToast('Yaratildi', 'success');
      return created;
    } catch {
      // optimistic
      const fake: Order = {
        id: 'tmp-' + Math.random().toString(36).slice(2),
        device: o.device ?? null,
        owner: o.owner ?? null,
        order_id: o.order_id ?? null,
        status: o.status ?? 'received',
        phone: o.phone ?? null,
        notes: o.notes ?? null,
        created_at: new Date().toISOString(),
      };
      set({ orders: [fake, ...get().orders] });
      get().pushToast('Yaratildi (offline)', 'info');
      return fake;
    }
  },

  loadAdminPromotions: async () => api.adminFetchPromotions(),
  createPromotion: async (p) => {
    await api.createPromotion(p);
    get().pushToast('Aksiya qoʻshildi', 'success');
  },
  updatePromotion: async (id, p) => {
    await api.updatePromotion(id, p);
    get().pushToast('Saqlandi', 'success');
  },
  deletePromotion: async (id) => {
    await api.deletePromotion(id);
    get().pushToast("O'chirildi", 'success');
  },
}));
