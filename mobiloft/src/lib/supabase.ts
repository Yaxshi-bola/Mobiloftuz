import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import type { Order, OrderPatch, OrderStatus, Promotion } from '../types';

const SUPABASE_URL = 'https://gmdbrbtvqpksgxrprili.supabase.co';
const SUPABASE_KEY = 'sb_publishable_HdIa2fTU10TdB1K1v_41hw_L8yMF_Ue';

let _client: SupabaseClient | null = null;

export const getClient = (): SupabaseClient => {
  if (!_client) {
    _client = createClient(SUPABASE_URL, SUPABASE_KEY, {
      auth: { persistSession: false, autoRefreshToken: false },
      global: {
        fetch: (url, options) =>
          fetch(url, { ...options, cache: 'no-store' }).catch((err) => {
            throw err;
          }),
      },
    });
  }
  return _client;
};

const CACHE_KEY_ORDERS = 'mobiloft:orders:v1';
const CACHE_KEY_PROMOS = 'mobiloft:promos:v1';

const safeRead = <T,>(key: string, fallback: T): T => {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
};

const safeWrite = (key: string, val: unknown) => {
  try {
    localStorage.setItem(key, JSON.stringify(val));
  } catch {
    /* ignore */
  }
};

// --- dual-schema adapter ---
// Primary fields: device, owner, order_id
// Fallback fields: model, customer_name, id
// We detect at runtime which schema is present and normalize.

interface RawRow {
  id?: string | number;
  device?: string;
  model?: string;
  owner?: string;
  customer_name?: string;
  order_id?: string;
  status?: string;
  phone?: string;
  notes?: string;
  created_at?: string;
  updated_at?: string;
}

const normalizeOrder = (r: RawRow): Order => {
  const id = String(r.id ?? r.order_id ?? crypto.randomUUID());
  return {
    id,
    device: r.device ?? r.model ?? null,
    owner: r.owner ?? r.customer_name ?? null,
    order_id: r.order_id ?? null,
    status: (r.status as OrderStatus) ?? null,
    phone: r.phone ?? null,
    notes: r.notes ?? null,
    created_at: r.created_at ?? null,
    model: r.model ?? null,
    customer_name: r.customer_name ?? null,
    updated_at: r.updated_at ?? null,
  };
};

const isSchemaError = (err: unknown): boolean => {
  if (!err || typeof err !== 'object') return false;
  const code = (err as { code?: string }).code;
  const msg = String((err as { message?: string }).message ?? '').toLowerCase();
  return code === 'PGRST204' || code === '400' || msg.includes('schema') || msg.includes('column');
};

const RETRY_DELAYS = [120, 280, 520];

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

// --- Public API with offline + retry + cache ---

const isNetworkError = (err: unknown): boolean => {
  if (!err) return false;
  const msg = String((err as { message?: string }).message ?? '').toLowerCase();
  return (
    msg.includes('failed to fetch') ||
    msg.includes('network') ||
    msg.includes('timeout') ||
    msg.includes('aborted')
  );
};

export const fetchOrders = async (): Promise<Order[]> => {
  const client = getClient();
  const tryQueries = async (): Promise<Order[]> => {
    // Primary
    const a = await client
      .from('orders')
      .select('id, device, owner, order_id, status, phone, notes, created_at, updated_at')
      .order('created_at', { ascending: false });
    if (a.error && isSchemaError(a.error)) throw a.error;
    if (a.error) throw a.error;
    return (a.data ?? []).map((r) => normalizeOrder(r as RawRow));
  };

  const tryFallback = async (): Promise<Order[]> => {
    const a = await client
      .from('orders')
      .select('id, model, customer_name, status, phone, notes, created_at, updated_at')
      .order('created_at', { ascending: false });
    if (a.error) throw a.error;
    return (a.data ?? []).map((r) => normalizeOrder(r as RawRow));
  };

  try {
    let lastErr: unknown = null;
    for (let i = 0; i < RETRY_DELAYS.length + 1; i++) {
      try {
        const data = await tryQueries();
        safeWrite(CACHE_KEY_ORDERS, data);
        return data;
      } catch (e) {
        lastErr = e;
        if (isSchemaError(e)) {
          // fallback path
          const data = await tryFallback();
          safeWrite(CACHE_KEY_ORDERS, data);
          return data;
        }
        if (i < RETRY_DELAYS.length) await sleep(RETRY_DELAYS[i]);
      }
    }
    throw lastErr;
  } catch (e) {
    if (isNetworkError(e)) {
      const cached = safeRead<Order[]>(CACHE_KEY_ORDERS, []);
      return cached;
    }
    // graceful fallback
    return safeRead<Order[]>(CACHE_KEY_ORDERS, []);
  }
};

export const updateOrderStatus = async (id: string, status: OrderStatus): Promise<void> => {
  const client = getClient();
  const apply = async () => {
    const a = await client.from('orders').update({ status }).eq('id', id);
    if (a.error && isSchemaError(a.error)) throw a.error;
    if (a.error) throw a.error;
  };
  try {
    await apply();
  } catch (e) {
    if (isSchemaError(e)) {
      // fallback — same column name generally works for status
      await client.from('orders').update({ status }).eq('id', id);
    } else {
      throw e;
    }
  }
};

export const patchOrder = async (id: string, patch: OrderPatch): Promise<void> => {
  const client = getClient();
  const body: Record<string, unknown> = {};
  if (patch.status !== undefined) body.status = patch.status;
  if (patch.device !== undefined) body.device = patch.device;
  if (patch.owner !== undefined) body.owner = patch.owner;
  if (patch.phone !== undefined) body.phone = patch.phone;
  if (patch.notes !== undefined) body.notes = patch.notes;

  const apply = async () => {
    const a = await client.from('orders').update(body).eq('id', id);
    if (a.error && isSchemaError(a.error)) throw a.error;
    if (a.error) throw a.error;
  };
  try {
    await apply();
  } catch (e) {
    if (isSchemaError(e)) {
      // fallback — translate device->model, owner->customer_name
      const fb: Record<string, unknown> = {};
      if (patch.device !== undefined) fb.model = patch.device;
      if (patch.owner !== undefined) fb.customer_name = patch.owner;
      if (patch.status !== undefined) fb.status = patch.status;
      if (patch.phone !== undefined) fb.phone = patch.phone;
      if (patch.notes !== undefined) fb.notes = patch.notes;
      await client.from('orders').update(fb).eq('id', id);
    } else {
      throw e;
    }
  }
};

export const deleteOrder = async (id: string): Promise<void> => {
  const client = getClient();
  const a = await client.from('orders').delete().eq('id', id);
  if (a.error) throw a.error;
};

export const createOrder = async (o: Partial<Order>): Promise<Order> => {
  const client = getClient();
  const body: Record<string, unknown> = {
    device: o.device ?? o.model ?? null,
    owner: o.owner ?? o.customer_name ?? null,
    order_id: o.order_id ?? null,
    status: o.status ?? 'received',
    phone: o.phone ?? null,
    notes: o.notes ?? null,
  };
  const a = await client.from('orders').insert(body).select().single();
  if (a.error && isSchemaError(a.error)) {
    // fallback
    const fb: Record<string, unknown> = {
      model: o.device ?? o.model ?? null,
      customer_name: o.owner ?? o.customer_name ?? null,
      status: o.status ?? 'received',
      phone: o.phone ?? null,
      notes: o.notes ?? null,
    };
    const b = await client.from('orders').insert(fb).select().single();
    if (b.error) throw b.error;
    return normalizeOrder(b.data as RawRow);
  }
  if (a.error) throw a.error;
  return normalizeOrder(a.data as RawRow);
};

// --- Promotions ---

export const fetchPromotions = async (): Promise<Promotion[]> => {
  const client = getClient();
  try {
    let lastErr: unknown = null;
    for (let i = 0; i < RETRY_DELAYS.length + 1; i++) {
      try {
        const a = await client
          .from('promotions')
          .select('id, title, description, image_url, active, created_at')
          .eq('active', true)
          .order('created_at', { ascending: false });
        if (a.error && isSchemaError(a.error)) throw a.error;
        if (a.error) throw a.error;
        const data = (a.data ?? []) as Promotion[];
        safeWrite(CACHE_KEY_PROMOS, data);
        return data;
      } catch (e) {
        lastErr = e;
        if (i < RETRY_DELAYS.length) await sleep(RETRY_DELAYS[i]);
      }
    }
    throw lastErr;
  } catch (e) {
    if (isNetworkError(e)) return safeRead<Promotion[]>(CACHE_KEY_PROMOS, []);
    return safeRead<Promotion[]>(CACHE_KEY_PROMOS, []);
  }
};

export const adminFetchPromotions = async (): Promise<Promotion[]> => {
  const client = getClient();
  const a = await client
    .from('promotions')
    .select('id, title, description, image_url, active, created_at')
    .order('created_at', { ascending: false });
  if (a.error) throw a.error;
  return (a.data ?? []) as Promotion[];
};

export const createPromotion = async (p: Partial<Promotion>): Promise<Promotion> => {
  const client = getClient();
  const a = await client
    .from('promotions')
    .insert({
      title: p.title ?? '',
      description: p.description ?? '',
      image_url: p.image_url ?? null,
      active: p.active ?? true,
    })
    .select()
    .single();
  if (a.error) throw a.error;
  return a.data as Promotion;
};

export const updatePromotion = async (id: string, p: Partial<Promotion>): Promise<void> => {
  const client = getClient();
  const body: Record<string, unknown> = {};
  if (p.title !== undefined) body.title = p.title;
  if (p.description !== undefined) body.description = p.description;
  if (p.image_url !== undefined) body.image_url = p.image_url;
  if (p.active !== undefined) body.active = p.active;
  const a = await client.from('promotions').update(body).eq('id', id);
  if (a.error) throw a.error;
};

export const deletePromotion = async (id: string): Promise<void> => {
  const client = getClient();
  const a = await client.from('promotions').delete().eq('id', id);
  if (a.error) throw a.error;
};
