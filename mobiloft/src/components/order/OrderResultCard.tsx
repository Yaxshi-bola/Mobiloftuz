import { motion } from 'framer-motion';
import { Smartphone, User, Hash, Calendar, ChevronRight, Phone } from 'lucide-react';
import type { Order } from '../../types';
import { formatDate, relativeTime } from '../../lib/util';
import { formatPretty } from '../../lib/phone';
import { Highlight } from '../search/SearchExperience';
import { STATUS_LABELS_UZ } from '../../types';

interface Props {
  order: Order;
  query?: string;
  onClick?: () => void;
}

const statusTone = (status?: string | null) => {
  switch (status) {
    case 'ready':
      return { color: '#a7ffd6', glow: 'rgba(167,255,214,0.4)' };
    case 'repairing':
    case 'testing':
      return { color: '#7aa2ff', glow: 'rgba(122,162,255,0.4)' };
    case 'awaiting_parts':
      return { color: '#ffd98a', glow: 'rgba(255,217,138,0.4)' };
    case 'diagnosing':
      return { color: '#b48bff', glow: 'rgba(180,139,255,0.4)' };
    default:
      return { color: '#c7c9d6', glow: 'rgba(199,201,214,0.3)' };
  }
};

export const OrderResultCard = ({ order, query, onClick }: Props) => {
  const tone = statusTone(order.status);
  return (
    <motion.button
      onClick={onClick}
      whileTap={{ scale: 0.985 }}
      className="w-full text-left glass-strong rounded-2xl p-4 relative overflow-hidden"
      style={{
        boxShadow: `0 0 0 1px ${tone.glow} inset, 0 20px 40px -20px rgba(0,0,0,0.6)`,
      }}
    >
      {/* accent strip */}
      <div
        className="absolute left-0 top-0 bottom-0 w-1"
        style={{
          background: `linear-gradient(180deg, ${tone.color} 0%, transparent 100%)`,
        }}
      />
      {/* shimmer */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            'linear-gradient(110deg, transparent 0%, transparent 40%, rgba(255,255,255,0.06) 50%, transparent 60%, transparent 100%)',
          transform: 'translateX(-120%)',
          animation: 'shimmer 4s ease-in-out infinite',
        }}
      />
      <div className="flex items-start gap-3">
        <div
          className="w-12 h-12 rounded-2xl glass flex items-center justify-center shrink-0"
          style={{ boxShadow: `0 0 20px ${tone.glow}` }}
        >
          <Smartphone size={20} className="text-titanium-50" />
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <h3 className="text-titanium-50 font-semibold text-[15px] truncate">
              <Highlight text={order.device ?? order.model ?? 'Nomaʼlum qurilma'} query={query ?? ''} />
            </h3>
            <span
              className="px-2 py-0.5 rounded-full text-[10px] uppercase tracking-widest2"
              style={{
                background: `${tone.color}20`,
                color: tone.color,
                border: `1px solid ${tone.color}40`,
              }}
            >
              {STATUS_LABELS_UZ[(order.status as never) ?? 'received']}
            </span>
          </div>
          <div className="mt-1 flex items-center gap-1.5 text-titanium-300 text-xs">
            <User size={11} />
            <span className="truncate">
              <Highlight text={order.owner ?? order.customer_name ?? '—'} query={query ?? ''} />
            </span>
            {order.phone && (
              <>
                <span className="opacity-50">·</span>
                <Phone size={11} />
                <span>
                  <Highlight text={formatPretty(order.phone)} query={query ?? ''} />
                </span>
              </>
            )}
          </div>
          <div className="mt-1 flex items-center gap-3 text-titanium-400 text-[11px]">
            {order.order_id && (
              <div className="flex items-center gap-1">
                <Hash size={10} />
                <span>
                  <Highlight text={order.order_id} query={query ?? ''} />
                </span>
              </div>
            )}
            <div className="flex items-center gap-1">
              <Calendar size={10} />
              <span>{relativeTime(order.created_at)}</span>
            </div>
            <span className="opacity-50">{formatDate(order.created_at)}</span>
          </div>
        </div>
        <ChevronRight size={18} className="text-titanium-400 mt-2" />
      </div>
    </motion.button>
  );
};
