import { AnimatePresence, motion } from 'framer-motion';
import { X, Smartphone, User, Phone, Hash, Calendar, FileText } from 'lucide-react';
import type { Order } from '../../types';
import { formatDate } from '../../lib/util';
import { formatPretty } from '../../lib/phone';
import { RepairTimeline } from './RepairTimeline';
import { translit } from '../../lib/translit';
import { useApp } from '../../store';

interface Props {
  order: Order | null;
  onClose: () => void;
}

export const OrderDetailSheet = ({ order, onClose }: Props) => {
  const authPassed = useApp((s) => s.authPassed);

  return (
    <AnimatePresence>
      {order && (
        <motion.div
          className="fixed inset-0 z-[140] flex items-end sm:items-center justify-center"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
        >
          <motion.div
            className="absolute inset-0"
            style={{ background: 'rgba(2,2,4,0.6)', backdropFilter: 'blur(30px)' }}
            onClick={onClose}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          />
          <motion.div
            className="relative w-full max-w-md glass-strong rounded-t-3xl sm:rounded-3xl overflow-hidden"
            style={{
              paddingBottom: 'calc(env(safe-area-inset-bottom, 0px) + 20px)',
              boxShadow: '0 0 0 1px rgba(255,255,255,0.06) inset, 0 30px 60px -20px rgba(0,0,0,0.8)',
            }}
            initial={{ y: 60, scale: 0.95, opacity: 0 }}
            animate={{ y: 0, scale: 1, opacity: 1 }}
            exit={{ y: 60, scale: 0.95, opacity: 0 }}
            transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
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
                opacity: 0.5,
              }}
            />

            {/* handle */}
            <div className="flex justify-center pt-3">
              <div className="w-10 h-1 rounded-full bg-white/20" />
            </div>

            {/* close */}
            <button
              onClick={onClose}
              className="absolute top-4 right-4 w-9 h-9 rounded-full glass flex items-center justify-center z-10"
            >
              <X size={16} className="text-titanium-100" />
            </button>

            <div className="p-6">
              <div className="flex items-center gap-3 mb-5">
                <div
                  className="w-14 h-14 rounded-2xl glass flex items-center justify-center"
                  style={{ boxShadow: '0 0 30px rgba(122,162,255,0.3)' }}
                >
                  <Smartphone size={24} className="text-titanium-50" />
                </div>
                <div className="flex-1">
                  <h2 className="text-titanium-50 font-semibold text-lg leading-tight">
                    {order.device ?? order.model ?? 'Nomaʼlum'}
                  </h2>
                  <div className="text-titanium-300 text-sm flex items-center gap-2 mt-0.5">
                    <User size={12} />
                    <span>{order.owner ?? order.customer_name ?? '—'}</span>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2 mb-5">
                <Field icon={<Hash size={12} />} label="Buyurtma ID" value={order.order_id ?? order.id} />
                <Field
                  icon={<Phone size={12} />}
                  label="Telefon"
                  value={order.phone ? formatPretty(order.phone) : '—'}
                />
                <Field
                  icon={<Calendar size={12} />}
                  label="Sana"
                  value={formatDate(order.created_at)}
                />
                <Field
                  icon={<FileText size={12} />}
                  label="Izoh"
                  value={order.notes ? translit(order.notes).slice(0, 40) : '—'}
                />
              </div>

              <div className="text-titanium-300 text-xs uppercase tracking-widest2 mb-3">
                Taʼmirlash jarayoni
              </div>
              <div className="pl-1">
                <RepairTimeline order={order} />
              </div>

              {authPassed && (
                <button
                  onClick={() => {
                    useApp.getState().setActiveTab('admin');
                    useApp.getState().openAdmin(true);
                  }}
                  className="mt-6 w-full glass rounded-2xl py-3 text-titanium-100 text-sm"
                >
                  Admin panelda ochish
                </button>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

const Field = ({
  icon,
  label,
  value,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
}) => (
  <div className="glass rounded-2xl p-3">
    <div className="flex items-center gap-1.5 text-titanium-400 text-[10px] uppercase tracking-widest2">
      {icon}
      <span>{label}</span>
    </div>
    <div className="text-titanium-50 text-sm mt-1 truncate">{value}</div>
  </div>
);
