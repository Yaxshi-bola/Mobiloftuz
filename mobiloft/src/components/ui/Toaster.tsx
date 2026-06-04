import { AnimatePresence, motion } from 'framer-motion';
import { useApp } from '../../store';
import { Check, Info, AlertTriangle } from 'lucide-react';

export const Toaster = () => {
  const toasts = useApp((s) => s.toasts);
  return (
    <div
      className="fixed left-0 right-0 z-[220] flex flex-col items-center gap-2 pointer-events-none"
      style={{
        bottom: 'calc(env(safe-area-inset-bottom, 0px) + 110px)',
      }}
    >
      <AnimatePresence>
        {toasts.map((t) => {
          const Icon = t.tone === 'success' ? Check : t.tone === 'error' ? AlertTriangle : Info;
          const color =
            t.tone === 'success' ? '#a7ffd6' : t.tone === 'error' ? '#ff5577' : '#7aa2ff';
          return (
            <motion.div
              key={t.id}
              initial={{ y: 30, opacity: 0, scale: 0.9 }}
              animate={{ y: 0, opacity: 1, scale: 1 }}
              exit={{ y: 20, opacity: 0, scale: 0.9 }}
              transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
              className="glass-strong rounded-full px-4 py-2 flex items-center gap-2"
              style={{
                boxShadow: `0 0 24px ${color}30, 0 0 0 1px ${color}40 inset`,
              }}
            >
              <Icon size={14} style={{ color }} />
              <span className="text-titanium-50 text-xs font-medium">{t.text}</span>
            </motion.div>
          );
        })}
      </AnimatePresence>
    </div>
  );
};
