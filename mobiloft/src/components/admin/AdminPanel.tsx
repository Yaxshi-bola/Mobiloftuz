import { AnimatePresence, motion } from 'framer-motion';
import { X, Plus, Edit3, Trash2, Check, Package, Megaphone, Search } from 'lucide-react';
import { useApp } from '../../store';
import { useEffect, useState } from 'react';
import type { Order, OrderPatch, OrderStatus, Promotion } from '../../types';
import { STATUS_FLOW, STATUS_LABELS_UZ } from '../../types';
import { translit } from '../../lib/translit';
import { haptic } from '../../lib/telegram';
import { Glass } from '../ui/Glass';
import { formatDate } from '../../lib/util';
import { fuzzyIncludes, normalizePhone } from '../../lib/phone';

type Tab = 'orders' | 'promotions';

export const AdminPanel = () => {
  const open = useApp((s) => s.adminOpen);
  const openAdmin = useApp((s) => s.openAdmin);
  const authPassed = useApp((s) => s.authPassed);
  const orders = useApp((s) => s.orders);
  const updateStatus = useApp((s) => s.updateStatus);
  const patchOrder = useApp((s) => s.patchOrder);
  const deleteOrder = useApp((s) => s.deleteOrder);
  const createOrder = useApp((s) => s.createOrder);
  const loadAdminPromotions = useApp((s) => s.loadAdminPromotions);
  const createPromotion = useApp((s) => s.createPromotion);
  const updatePromotion = useApp((s) => s.updatePromotion);
  const deletePromotion = useApp((s) => s.deletePromotion);

  const [tab, setTab] = useState<Tab>('orders');
  const [search, setSearch] = useState('');
  const [editing, setEditing] = useState<Order | null>(null);
  const [creating, setCreating] = useState(false);
  const [promoEditing, setPromoEditing] = useState<Promotion | null>(null);
  const [promoCreating, setPromoCreating] = useState(false);
  const [promos, setPromos] = useState<Promotion[]>([]);

  useEffect(() => {
    if (open) {
      loadAdminPromotions().then(setPromos).catch(() => setPromos([]));
    }
  }, [open, loadAdminPromotions]);

  const filteredOrders = orders.filter((o) => {
    if (!search) return true;
    const q = search;
    if (normalizePhone(q) && (o.phone || '').includes(normalizePhone(q))) return true;
    return fuzzyIncludes(o.device ?? '', q) || fuzzyIncludes(o.owner ?? '', q) || fuzzyIncludes(o.order_id ?? '', q);
  });

  return (
    <AnimatePresence>
      {open && authPassed && (
        <motion.div
          className="fixed inset-0 z-[160] flex items-end sm:items-center justify-center"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
        >
          <motion.div
            className="absolute inset-0"
            style={{ background: 'rgba(2,2,4,0.6)', backdropFilter: 'blur(30px)' }}
            onClick={() => openAdmin(false)}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          />
          <motion.div
            className="relative w-full max-w-2xl max-h-[92vh] glass-strong rounded-t-3xl sm:rounded-3xl overflow-hidden flex flex-col"
            style={{
              paddingBottom: 'calc(env(safe-area-inset-bottom, 0px) + 8px)',
              boxShadow: '0 0 0 1px rgba(255,255,255,0.06) inset, 0 30px 60px -20px rgba(0,0,0,0.8)',
            }}
            initial={{ y: 60, opacity: 0, scale: 0.97 }}
            animate={{ y: 0, opacity: 1, scale: 1 }}
            exit={{ y: 60, opacity: 0, scale: 0.97 }}
            transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
          >
            {/* iridescent border */}
            <div
              className="absolute inset-0 rounded-3xl pointer-events-none"
              style={{
                background:
                  'linear-gradient(135deg, #b48bff 0%, #7ee6ff 25%, #a7ffd6 50%, #ffd98a 75%, #ff8ad1 100%)',
                backgroundSize: '200% 200%',
                animation: 'beam-flow 5s linear infinite',
                mask: 'linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0)',
                WebkitMask: 'linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0)',
                maskComposite: 'exclude',
                WebkitMaskComposite: 'xor',
                padding: 1,
                opacity: 0.4,
              }}
            />

            {/* Header */}
            <div className="px-5 pt-4 pb-3 border-b border-white/5 flex items-center justify-between">
              <div>
                <h2 className="text-titanium-50 text-lg font-semibold">Admin panel</h2>
                <p className="text-titanium-400 text-xs mt-0.5">Buyurtmalar va aksiyalar</p>
              </div>
              <button
                onClick={() => openAdmin(false)}
                className="w-9 h-9 rounded-full glass flex items-center justify-center"
              >
                <X size={16} className="text-titanium-100" />
              </button>
            </div>

            {/* Tabs */}
            <div className="px-5 py-3 flex items-center gap-2">
              <TabBtn
                active={tab === 'orders'}
                onClick={() => {
                  haptic('selection');
                  setTab('orders');
                }}
                icon={<Package size={14} />}
                label="Buyurtmalar"
                count={orders.length}
              />
              <TabBtn
                active={tab === 'promotions'}
                onClick={() => {
                  haptic('selection');
                  setTab('promotions');
                }}
                icon={<Megaphone size={14} />}
                label="Aksiyalar"
                count={promos.length}
              />
            </div>

            {/* Content */}
            <div className="flex-1 overflow-y-auto px-5 pb-3">
              {tab === 'orders' ? (
                <>
                  <div className="flex items-center gap-2 mb-3">
                    <div className="flex-1 relative">
                      <Search
                        size={14}
                        className="absolute left-3 top-1/2 -translate-y-1/2 text-titanium-400"
                      />
                      <input
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        placeholder="Buyurtma qidirish..."
                        className="w-full glass rounded-xl pl-9 pr-3 py-2 text-sm text-titanium-50 placeholder:text-titanium-400"
                      />
                    </div>
                    <button
                      onClick={() => {
                        haptic('medium');
                        setCreating(true);
                      }}
                      className="w-10 h-10 rounded-xl flex items-center justify-center"
                      style={{
                        background:
                          'linear-gradient(135deg, #7aa2ff 0%, #3b6dff 50%, #0e3bd1 100%)',
                        boxShadow: '0 0 20px rgba(59,109,255,0.5)',
                      }}
                    >
                      <Plus size={18} className="text-white" />
                    </button>
                  </div>

                  <div className="space-y-2">
                    {filteredOrders.length === 0 && (
                      <div className="text-center text-titanium-400 text-sm py-10">
                        Buyurtmalar topilmadi
                      </div>
                    )}
                    {filteredOrders.map((o) => (
                      <AdminOrderRow
                        key={o.id}
                        order={o}
                        onStatus={async (status) => {
                          haptic('medium');
                          await updateStatus(o.id, status);
                        }}
                        onEdit={() => {
                          haptic('light');
                          setEditing(o);
                        }}
                        onDelete={async () => {
                          haptic('warning');
                          await deleteOrder(o.id);
                        }}
                      />
                    ))}
                  </div>
                </>
              ) : (
                <>
                  <div className="flex items-center justify-end mb-3">
                    <button
                      onClick={() => {
                        haptic('medium');
                        setPromoCreating(true);
                      }}
                      className="px-3 py-2 rounded-xl flex items-center gap-1.5 text-sm text-titanium-50"
                      style={{
                        background:
                          'linear-gradient(135deg, rgba(180,139,255,0.3) 0%, rgba(126,230,255,0.2) 100%)',
                        boxShadow: '0 0 16px rgba(180,139,255,0.3)',
                      }}
                    >
                      <Plus size={14} />
                      Yangi aksiya
                    </button>
                  </div>
                  <div className="space-y-2">
                    {promos.length === 0 && (
                      <div className="text-center text-titanium-400 text-sm py-10">
                        Aksiyalar yoʻq
                      </div>
                    )}
                    {promos.map((p) => (
                      <AdminPromoRow
                        key={p.id}
                        promo={p}
                        onEdit={() => {
                          haptic('light');
                          setPromoEditing(p);
                        }}
                        onDelete={async () => {
                          haptic('warning');
                          await deletePromotion(p.id);
                          setPromos(await loadAdminPromotions());
                        }}
                        onToggle={async () => {
                          haptic('selection');
                          await updatePromotion(p.id, { active: !p.active });
                          setPromos(await loadAdminPromotions());
                        }}
                      />
                    ))}
                  </div>
                </>
              )}
            </div>
          </motion.div>

          {/* Modals */}
          <OrderEditModal
            order={editing}
            onClose={() => setEditing(null)}
            onSave={async (patch) => {
              if (editing) {
                await patchOrder(editing.id, patch);
              }
              setEditing(null);
            }}
            onDelete={async () => {
              if (editing) {
                await deleteOrder(editing.id);
              }
              setEditing(null);
            }}
          />
          <OrderCreateModal
            open={creating}
            onClose={() => setCreating(false)}
            onCreate={async (patch) => {
              await createOrder(patch);
              setCreating(false);
            }}
          />
          <PromoEditModal
            promo={promoEditing}
            onClose={() => setPromoEditing(null)}
            onSave={async (patch) => {
              if (promoEditing) {
                await updatePromotion(promoEditing.id, patch);
                setPromos(await loadAdminPromotions());
              }
              setPromoEditing(null);
            }}
            onDelete={async () => {
              if (promoEditing) {
                await deletePromotion(promoEditing.id);
                setPromos(await loadAdminPromotions());
              }
              setPromoEditing(null);
            }}
          />
          <PromoCreateModal
            open={promoCreating}
            onClose={() => setPromoCreating(false)}
            onCreate={async (p) => {
              await createPromotion(p);
              setPromos(await loadAdminPromotions());
              setPromoCreating(false);
            }}
          />
        </motion.div>
      )}
    </AnimatePresence>
  );
};

const TabBtn = ({
  active,
  onClick,
  icon,
  label,
  count,
}: {
  active: boolean;
  onClick: () => void;
  icon: React.ReactNode;
  label: string;
  count: number;
}) => (
  <button
    onClick={onClick}
    className="flex-1 glass rounded-xl px-3 py-2.5 flex items-center justify-center gap-2"
    style={
      active
        ? {
            background:
              'linear-gradient(135deg, rgba(59,109,255,0.25) 0%, rgba(122,162,255,0.1) 100%)',
            boxShadow: '0 0 16px rgba(59,109,255,0.3) inset',
          }
        : undefined
    }
  >
    <span style={{ color: active ? '#7aa2ff' : '#73768b' }}>{icon}</span>
    <span
      className="text-sm font-medium"
      style={{ color: active ? '#f6f7fb' : '#9ea1b3' }}
    >
      {label}
    </span>
    <span
      className="text-[10px] px-1.5 py-0.5 rounded-full"
      style={{
        background: active ? 'rgba(122,162,255,0.2)' : 'rgba(255,255,255,0.05)',
        color: active ? '#7aa2ff' : '#73768b',
      }}
    >
      {count}
    </span>
  </button>
);

const AdminOrderRow = ({
  order,
  onStatus,
  onEdit,
  onDelete,
}: {
  order: Order;
  onStatus: (s: OrderStatus) => Promise<void>;
  onEdit: () => void;
  onDelete: () => Promise<void>;
}) => {
  const [openStatus, setOpenStatus] = useState(false);
  const statusTone = order.status === 'ready' ? '#a7ffd6' : '#7aa2ff';
  return (
    <Glass strong className="p-3">
      <div className="flex items-center gap-3">
        <div
          className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0"
          style={{
            background: `linear-gradient(135deg, ${statusTone}30, ${statusTone}10)`,
            boxShadow: `0 0 12px ${statusTone}30`,
          }}
        >
          <Package size={16} style={{ color: statusTone }} />
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2">
            <h4 className="text-titanium-50 text-sm font-medium truncate">
              {order.device ?? order.model ?? '—'}
            </h4>
            <span
              className="text-[10px] uppercase tracking-widest2 px-1.5 py-0.5 rounded-full"
              style={{
                background: `${statusTone}15`,
                color: statusTone,
                border: `1px solid ${statusTone}30`,
              }}
            >
              {STATUS_LABELS_UZ[(order.status as never) ?? 'received']}
            </span>
          </div>
          <div className="text-titanium-400 text-[11px] truncate mt-0.5">
            {order.owner ?? order.customer_name ?? '—'} · {order.order_id ?? order.id} ·{' '}
            {formatDate(order.created_at)}
          </div>
        </div>
        <div className="flex items-center gap-1">
          <button
            onClick={onEdit}
            className="w-8 h-8 rounded-lg glass flex items-center justify-center"
          >
            <Edit3 size={13} className="text-titanium-100" />
          </button>
          <button
            onClick={onDelete}
            className="w-8 h-8 rounded-lg glass flex items-center justify-center"
          >
            <Trash2 size={13} className="text-red-300" />
          </button>
        </div>
      </div>

      <button
        onClick={() => setOpenStatus(!openStatus)}
        className="mt-2 w-full text-xs text-titanium-300 glass rounded-lg py-1.5"
      >
        Status oʻzgartirish
      </button>

      {openStatus && (
        <motion.div
          initial={{ height: 0, opacity: 0 }}
          animate={{ height: 'auto', opacity: 1 }}
          exit={{ height: 0, opacity: 0 }}
          className="overflow-hidden"
        >
          <div className="grid grid-cols-2 gap-1.5 mt-2">
            {STATUS_FLOW.map((s) => {
              const active = order.status === s;
              return (
                <button
                  key={s}
                  onClick={async () => {
                    await onStatus(s);
                    setOpenStatus(false);
                  }}
                  className="text-[11px] py-2 px-2 rounded-lg flex items-center gap-1.5"
                  style={
                    active
                      ? {
                          background:
                            'linear-gradient(135deg, rgba(122,162,255,0.3) 0%, rgba(59,109,255,0.15) 100%)',
                          color: '#7aa2ff',
                          border: '1px solid rgba(122,162,255,0.4)',
                        }
                      : {
                          background: 'rgba(255,255,255,0.04)',
                          color: '#c7c9d6',
                          border: '1px solid rgba(255,255,255,0.06)',
                        }
                  }
                >
                  {active && <Check size={10} />}
                  {STATUS_LABELS_UZ[s]}
                </button>
              );
            })}
          </div>
        </motion.div>
      )}
    </Glass>
  );
};

const AdminPromoRow = ({
  promo,
  onEdit,
  onDelete,
  onToggle,
}: {
  promo: Promotion;
  onEdit: () => void;
  onDelete: () => Promise<void>;
  onToggle: () => Promise<void>;
}) => (
  <Glass strong className="p-3 flex items-center gap-3">
    <div
      className="w-12 h-12 rounded-xl flex items-center justify-center shrink-0 overflow-hidden"
      style={{
        background:
          'linear-gradient(135deg, rgba(180,139,255,0.3) 0%, rgba(126,230,255,0.2) 100%)',
        boxShadow: '0 0 16px rgba(180,139,255,0.3)',
      }}
    >
      {promo.image_url ? (
        <img src={promo.image_url} alt="" className="w-full h-full object-cover" />
      ) : (
        <Megaphone size={18} className="text-titanium-50" />
      )}
    </div>
    <div className="flex-1 min-w-0">
      <h4 className="text-titanium-50 text-sm font-medium truncate">
        {translit(promo.title)}
      </h4>
      <p className="text-titanium-400 text-[11px] truncate mt-0.5">
        {translit(promo.description)}
      </p>
    </div>
    <button
      onClick={onToggle}
      className="px-2 py-1 rounded-md text-[10px] uppercase tracking-widest2"
      style={{
        background: promo.active
          ? 'linear-gradient(135deg, rgba(167,255,214,0.2), rgba(167,255,214,0.05))'
          : 'rgba(255,255,255,0.04)',
        color: promo.active ? '#a7ffd6' : '#73768b',
        border: `1px solid ${promo.active ? 'rgba(167,255,214,0.3)' : 'rgba(255,255,255,0.06)'}`,
      }}
    >
      {promo.active ? 'Faol' : 'Nofaol'}
    </button>
    <button
      onClick={onEdit}
      className="w-8 h-8 rounded-lg glass flex items-center justify-center"
    >
      <Edit3 size={13} className="text-titanium-100" />
    </button>
    <button
      onClick={onDelete}
      className="w-8 h-8 rounded-lg glass flex items-center justify-center"
    >
      <Trash2 size={13} className="text-red-300" />
    </button>
  </Glass>
);

interface OrderEditProps {
  order: Order | null;
  onClose: () => void;
  onSave: (patch: OrderPatch) => Promise<void>;
  onDelete: () => Promise<void>;
}

const OrderEditModal = ({ order, onClose, onSave, onDelete }: OrderEditProps) => {
  const [device, setDevice] = useState(order?.device ?? '');
  const [owner, setOwner] = useState(order?.owner ?? '');
  const [phone, setPhone] = useState(order?.phone ?? '');
  const [notes, setNotes] = useState(order?.notes ?? '');
  const [status, setStatus] = useState<OrderStatus>(
    (order?.status as OrderStatus) ?? 'received'
  );
  useEffect(() => {
    setDevice(order?.device ?? '');
    setOwner(order?.owner ?? '');
    setPhone(order?.phone ?? '');
    setNotes(order?.notes ?? '');
    setStatus((order?.status as OrderStatus) ?? 'received');
  }, [order]);

  if (!order) return null;

  return (
    <ModalSheet onClose={onClose} title="Buyurtmani tahrirlash">
      <Field label="Qurilma">
        <input
          value={device}
          onChange={(e) => setDevice(translit(e.target.value))}
          className="modal-input"
        />
      </Field>
      <Field label="Mijoz">
        <input
          value={owner}
          onChange={(e) => setOwner(translit(e.target.value))}
          className="modal-input"
        />
      </Field>
      <Field label="Telefon">
        <input
          value={phone}
          onChange={(e) => setPhone(e.target.value)}
          className="modal-input"
          inputMode="tel"
        />
      </Field>
      <Field label="Izoh">
        <textarea
          value={notes}
          onChange={(e) => setNotes(translit(e.target.value))}
          rows={2}
          className="modal-input"
        />
      </Field>
      <Field label="Status">
        <div className="grid grid-cols-2 gap-1.5">
          {STATUS_FLOW.map((s) => (
            <button
              key={s}
              onClick={() => setStatus(s)}
              className="text-[11px] py-2 px-2 rounded-lg"
              style={
                status === s
                  ? {
                      background:
                        'linear-gradient(135deg, rgba(122,162,255,0.3) 0%, rgba(59,109,255,0.15) 100%)',
                      color: '#7aa2ff',
                      border: '1px solid rgba(122,162,255,0.4)',
                    }
                  : {
                      background: 'rgba(255,255,255,0.04)',
                      color: '#c7c9d6',
                      border: '1px solid rgba(255,255,255,0.06)',
                    }
              }
            >
              {STATUS_LABELS_UZ[s]}
            </button>
          ))}
        </div>
      </Field>
      <div className="flex gap-2 mt-4">
        <button
          onClick={async () => {
            haptic('warning');
            await onDelete();
          }}
          className="flex-1 glass rounded-xl py-3 text-sm text-red-300 flex items-center justify-center gap-1.5"
        >
          <Trash2 size={14} />
          Oʻchirish
        </button>
        <button
          onClick={async () => {
            haptic('success');
            await onSave({ device, owner, phone, notes, status });
          }}
          className="flex-[2] rounded-xl py-3 text-sm text-white font-medium flex items-center justify-center gap-1.5"
          style={{
            background:
              'linear-gradient(135deg, #7aa2ff 0%, #3b6dff 50%, #0e3bd1 100%)',
            boxShadow: '0 0 24px rgba(59,109,255,0.4)',
          }}
        >
          <Check size={14} />
          Saqlash
        </button>
      </div>
    </ModalSheet>
  );
};

const OrderCreateModal = ({
  open,
  onClose,
  onCreate,
}: {
  open: boolean;
  onClose: () => void;
  onCreate: (patch: OrderPatch) => Promise<void>;
}) => {
  const [device, setDevice] = useState('');
  const [owner, setOwner] = useState('');
  const [phone, setPhone] = useState('');
  const [notes, setNotes] = useState('');

  if (!open) return null;
  return (
    <ModalSheet onClose={onClose} title="Yangi buyurtma">
      <Field label="Qurilma">
        <input
          value={device}
          onChange={(e) => setDevice(translit(e.target.value))}
          placeholder="iPhone 15 Pro"
          className="modal-input"
        />
      </Field>
      <Field label="Mijoz">
        <input
          value={owner}
          onChange={(e) => setOwner(translit(e.target.value))}
          placeholder="Ism Familiya"
          className="modal-input"
        />
      </Field>
      <Field label="Telefon">
        <input
          value={phone}
          onChange={(e) => setPhone(e.target.value)}
          placeholder="+998 90 123 00 35"
          className="modal-input"
          inputMode="tel"
        />
      </Field>
      <Field label="Izoh">
        <textarea
          value={notes}
          onChange={(e) => setNotes(translit(e.target.value))}
          rows={2}
          placeholder="Muammo tavsifi"
          className="modal-input"
        />
      </Field>
      <button
        onClick={async () => {
          haptic('success');
          await onCreate({ device, owner, phone, notes });
        }}
        className="w-full mt-4 rounded-xl py-3 text-sm text-white font-medium"
        style={{
          background:
            'linear-gradient(135deg, #7aa2ff 0%, #3b6dff 50%, #0e3bd1 100%)',
          boxShadow: '0 0 24px rgba(59,109,255,0.4)',
        }}
      >
        Yaratish
      </button>
    </ModalSheet>
  );
};

const PromoEditModal = ({
  promo,
  onClose,
  onSave,
  onDelete,
}: {
  promo: Promotion | null;
  onClose: () => void;
  onSave: (patch: Partial<Promotion>) => Promise<void>;
  onDelete: () => Promise<void>;
}) => {
  const [title, setTitle] = useState(promo?.title ?? '');
  const [description, setDescription] = useState(promo?.description ?? '');
  const [imageUrl, setImageUrl] = useState(promo?.image_url ?? '');
  const [active, setActive] = useState(promo?.active ?? true);
  useEffect(() => {
    setTitle(promo?.title ?? '');
    setDescription(promo?.description ?? '');
    setImageUrl(promo?.image_url ?? '');
    setActive(promo?.active ?? true);
  }, [promo]);
  if (!promo) return null;
  return (
    <ModalSheet onClose={onClose} title="Aksiyani tahrirlash">
      <Field label="Sarlavha">
        <input
          value={title}
          onChange={(e) => setTitle(translit(e.target.value))}
          className="modal-input"
        />
      </Field>
      <Field label="Tavsif">
        <textarea
          value={description}
          onChange={(e) => setDescription(translit(e.target.value))}
          rows={3}
          className="modal-input"
        />
      </Field>
      <Field label="Rasm URL">
        <input
          value={imageUrl}
          onChange={(e) => setImageUrl(e.target.value)}
          placeholder="https://..."
          className="modal-input"
        />
      </Field>
      <Field label="Holat">
        <button
          onClick={() => setActive(!active)}
          className="w-full glass rounded-xl py-2.5 text-sm"
          style={{ color: active ? '#a7ffd6' : '#73768b' }}
        >
          {active ? 'Faol' : 'Nofaol'}
        </button>
      </Field>
      <div className="flex gap-2 mt-4">
        <button
          onClick={async () => {
            haptic('warning');
            await onDelete();
          }}
          className="flex-1 glass rounded-xl py-3 text-sm text-red-300 flex items-center justify-center gap-1.5"
        >
          <Trash2 size={14} />
          Oʻchirish
        </button>
        <button
          onClick={async () => {
            haptic('success');
            await onSave({ title, description, image_url: imageUrl, active });
          }}
          className="flex-[2] rounded-xl py-3 text-sm text-white font-medium"
          style={{
            background:
              'linear-gradient(135deg, #b48bff 0%, #7ee6ff 100%)',
            boxShadow: '0 0 24px rgba(180,139,255,0.4)',
          }}
        >
          Saqlash
        </button>
      </div>
    </ModalSheet>
  );
};

const PromoCreateModal = ({
  open,
  onClose,
  onCreate,
}: {
  open: boolean;
  onClose: () => void;
  onCreate: (p: Partial<Promotion>) => Promise<void>;
}) => {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  if (!open) return null;
  return (
    <ModalSheet onClose={onClose} title="Yangi aksiya">
      <Field label="Sarlavha">
        <input
          value={title}
          onChange={(e) => setTitle(translit(e.target.value))}
          placeholder="Yangi chegirma"
          className="modal-input"
        />
      </Field>
      <Field label="Tavsif">
        <textarea
          value={description}
          onChange={(e) => setDescription(translit(e.target.value))}
          rows={3}
          placeholder="Aksiya haqida batafsil"
          className="modal-input"
        />
      </Field>
      <Field label="Rasm URL (ixtiyoriy)">
        <input
          value={imageUrl}
          onChange={(e) => setImageUrl(e.target.value)}
          placeholder="https://..."
          className="modal-input"
        />
      </Field>
      <button
        onClick={async () => {
          haptic('success');
          await onCreate({ title, description, image_url: imageUrl, active: true });
        }}
        className="w-full mt-4 rounded-xl py-3 text-sm text-white font-medium"
        style={{
          background:
            'linear-gradient(135deg, #b48bff 0%, #7ee6ff 100%)',
          boxShadow: '0 0 24px rgba(180,139,255,0.4)',
        }}
      >
        Yaratish
      </button>
    </ModalSheet>
  );
};

const ModalSheet = ({
  onClose,
  title,
  children,
}: {
  onClose: () => void;
  title: string;
  children: React.ReactNode;
}) => (
  <AnimatePresence>
    <motion.div
      key="modal-sheet"
      className="fixed inset-0 z-[200] flex items-end sm:items-center justify-center"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
    >
      <motion.div
        className="absolute inset-0"
        style={{ background: 'rgba(2,2,4,0.7)', backdropFilter: 'blur(40px)' }}
        onClick={onClose}
      />
      <motion.div
        className="relative w-full max-w-md glass-strong rounded-t-3xl sm:rounded-3xl overflow-hidden"
        style={{
          paddingBottom: 'calc(env(safe-area-inset-bottom, 0px) + 20px)',
          boxShadow: '0 0 0 1px rgba(255,255,255,0.06) inset, 0 30px 60px -20px rgba(0,0,0,0.8)',
        }}
        initial={{ y: 60, scale: 0.97 }}
        animate={{ y: 0, scale: 1 }}
        exit={{ y: 60, scale: 0.97 }}
        transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
      >
        <div className="flex justify-center pt-3">
          <div className="w-10 h-1 rounded-full bg-white/20" />
        </div>
        <button
          onClick={onClose}
          className="absolute top-4 right-4 w-9 h-9 rounded-full glass flex items-center justify-center z-10"
        >
          <X size={16} className="text-titanium-100" />
        </button>
        <div className="p-5 max-h-[80vh] overflow-y-auto">
          <h3 className="text-titanium-50 text-lg font-semibold mb-4">{title}</h3>
          {children}
        </div>
      </motion.div>
      <style>{`.modal-input { width: 100%; background: rgba(255,255,255,0.04); border: 1px solid rgba(255,255,255,0.08); border-radius: 12px; padding: 10px 12px; color: #f6f7fb; font-size: 14px; outline: none; transition: border-color .2s; } .modal-input:focus { border-color: rgba(122,162,255,0.4); box-shadow: 0 0 0 1px rgba(122,162,255,0.2); }`}</style>
    </motion.div>
  </AnimatePresence>
);

const Field = ({ label, children }: { label: string; children: React.ReactNode }) => (
  <div className="mb-3">
    <div className="text-titanium-400 text-[10px] uppercase tracking-widest2 mb-1.5">{label}</div>
    {children}
  </div>
);
