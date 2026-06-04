import { motion } from 'framer-motion';
import { Check, Loader2, Clock } from 'lucide-react';
import type { Order, OrderStatus } from '../../types';
import { STATUS_FLOW, STATUS_LABELS_UZ } from '../../types';

interface Props {
  order: Order;
}

const stageIndex = (s?: OrderStatus | string | null): number => {
  if (!s) return -1;
  const i = STATUS_FLOW.indexOf(s as OrderStatus);
  return i;
};

export const RepairTimeline = ({ order }: Props) => {
  const currentIdx = stageIndex(order.status);

  return (
    <div className="relative">
      {/* vertical track */}
      <div className="absolute left-[19px] top-3 bottom-3 w-px bg-gradient-to-b from-white/10 via-white/10 to-white/0" />
      {/* active beam */}
      <motion.div
        className="absolute left-[19px] top-3 w-px beam-line"
        initial={{ height: 0 }}
        animate={{
          height: `${Math.max(0, (currentIdx / (STATUS_FLOW.length - 1)) * 100)}%`,
        }}
        transition={{ duration: 1.2, ease: [0.22, 1, 0.36, 1] }}
        style={{ maxHeight: 'calc(100% - 24px)' }}
      />
      <div className="space-y-5">
        {STATUS_FLOW.map((s, i) => {
          const done = i < currentIdx;
          const active = i === currentIdx;
          const upcoming = i > currentIdx;
          return (
            <TimelineNode
              key={s}
              status={s}
              done={done}
              active={active}
              upcoming={upcoming}
              index={i}
            />
          );
        })}
      </div>
    </div>
  );
};

const TimelineNode = ({
  status,
  done,
  active,
  upcoming,
  index,
}: {
  status: OrderStatus;
  done: boolean;
  active: boolean;
  upcoming: boolean;
  index: number;
}) => {
  const color = active
    ? '#7aa2ff'
    : done
      ? '#a7ffd6'
      : upcoming
        ? '#52556b'
        : '#73768b';

  return (
    <motion.div
      className="flex items-start gap-3"
      initial={{ opacity: 0, x: -10 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ delay: 0.1 + index * 0.05, duration: 0.4 }}
    >
      <div className="relative">
        <motion.div
          className="w-10 h-10 rounded-full flex items-center justify-center glass-strong"
          style={{
            boxShadow: active
              ? `0 0 0 1px ${color}80 inset, 0 0 24px ${color}80`
              : done
                ? `0 0 0 1px ${color}40 inset`
                : 'none',
          }}
          animate={
            active
              ? { scale: [1, 1.08, 1] }
              : { scale: 1 }
          }
          transition={{ duration: 1.6, repeat: active ? Infinity : 0, ease: 'easeInOut' }}
        >
          {done ? (
            <Check size={16} className="text-iridescent-mint" />
          ) : active ? (
            <Loader2 size={16} className="text-royal-400 animate-spin" />
          ) : (
            <Clock size={16} className="text-titanium-400" />
          )}
        </motion.div>
        {/* pulse ring on active */}
        {active && (
          <span
            className="absolute inset-0 rounded-full pointer-events-none"
            style={{
              boxShadow: '0 0 0 0 rgba(122,162,255,0.55)',
              animation: 'pulse-ring 2s ease-out infinite',
            }}
          />
        )}
      </div>
      <div className="flex-1 pt-1.5">
        <div
          className="text-sm font-medium"
          style={{ color: active ? '#f6f7fb' : done ? '#c7c9d6' : '#73768b' }}
        >
          {STATUS_LABELS_UZ[status]}
        </div>
        <div className="text-[11px] text-titanium-400 mt-0.5">
          {done ? 'Yakunlandi' : active ? 'Hozirda' : upcoming ? 'Kutilmoqda' : ''}
        </div>
      </div>
    </motion.div>
  );
};
