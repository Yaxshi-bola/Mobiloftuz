import { useApp } from '../../store';
import { motion, AnimatePresence } from 'framer-motion';
import { WifiOff } from 'lucide-react';

export const OfflineBanner = () => {
  const online = useApp((s) => s.online);
  return (
    <AnimatePresence>
      {!online && (
        <motion.div
          initial={{ y: -40, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: -40, opacity: 0 }}
          className="fixed left-3 right-3 z-[180] glass-strong rounded-2xl px-3 py-2 flex items-center gap-2"
          style={{
            top: 'calc(env(safe-area-inset-top, 0px) + 50px)',
            boxShadow: '0 0 20px rgba(255,217,138,0.2)',
          }}
        >
          <div
            className="w-7 h-7 rounded-lg flex items-center justify-center"
            style={{
              background: 'linear-gradient(135deg, rgba(255,217,138,0.3), rgba(255,138,209,0.15))',
            }}
          >
            <WifiOff size={14} className="text-iridescent-gold" />
          </div>
          <div className="flex-1 min-w-0">
            <div className="text-titanium-50 text-xs font-medium">Oflayn rejim</div>
            <div className="text-titanium-400 text-[10px]">Maʼlumotlar saqlanmoqda</div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
