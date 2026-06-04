import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Signal, Wifi, BatteryFull } from 'lucide-react';

const useNow = () => {
  const [now, setNow] = useState(new Date());
  useEffect(() => {
    const t = setInterval(() => setNow(new Date()), 1000 * 30);
    return () => clearInterval(t);
  }, []);
  return now;
};

const useBattery = () => {
  const [level, setLevel] = useState<number | null>(null);
  useEffect(() => {
    let mounted = true;
    const anyNav = navigator as unknown as {
      getBattery?: () => Promise<{ level: number; addEventListener: (e: string, f: () => void) => void }>;
    };
    if (anyNav.getBattery) {
      anyNav
        .getBattery()
        .then((b) => {
          if (!mounted) return;
          setLevel(Math.round(b.level * 100));
          b.addEventListener('levelchange', () => setLevel(Math.round(b.level * 100)));
        })
        .catch(() => setLevel(92));
    } else {
      setLevel(92);
    }
    return () => {
      mounted = false;
    };
  }, []);
  return level ?? 92;
};

export const StatusBar = () => {
  const now = useNow();
  const battery = useBattery();
  const hh = String(now.getHours()).padStart(2, '0');
  const mm = String(now.getMinutes()).padStart(2, '0');

  return (
    <motion.div
      initial={{ opacity: 0, y: -8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: 0.2 }}
      className="relative z-50 flex items-center justify-between px-6 pt-3 pb-1"
      style={{ paddingTop: 'calc(env(safe-area-inset-top, 0px) + 8px)' }}
    >
      <div
        className="text-titanium-50 font-semibold tabular-nums"
        style={{ fontSize: 14, letterSpacing: '0.01em' }}
      >
        {hh}:{mm}
      </div>

      {/* Dynamic Island */}
      <div className="absolute left-1/2 -translate-x-1/2 top-2">
        <div
          className="bg-black rounded-full"
          style={{
            width: 96,
            height: 26,
            boxShadow: 'inset 0 0 0 1px rgba(255,255,255,0.05)',
          }}
        />
      </div>

      <div className="flex items-center gap-1.5 text-titanium-50">
        {/* signal */}
        <Signal size={14} strokeWidth={2.5} />
        {/* wifi */}
        <Wifi size={14} strokeWidth={2.5} />
        {/* battery */}
        <div className="flex items-center gap-1">
          <span className="text-[10px] tabular-nums" style={{ fontFeatureSettings: '"tnum"' }}>
            {battery}%
          </span>
          <div
            className="relative"
            style={{
              width: 22,
              height: 11,
              border: '1.2px solid rgba(255,255,255,0.7)',
              borderRadius: 3,
              padding: 1,
            }}
          >
            <motion.div
              className="h-full rounded-[1px] bg-white"
              animate={{ width: `${battery}%` }}
              transition={{ duration: 0.6 }}
            />
            <div
              className="absolute -right-[3px] top-1/2 -translate-y-1/2"
              style={{
                width: 2,
                height: 4,
                background: 'rgba(255,255,255,0.7)',
                borderRadius: '0 1px 1px 0',
              }}
            />
          </div>
          {/* Fallback icon if static */}
          <BatteryFull size={14} strokeWidth={2.5} className="hidden" />
        </div>
      </div>
    </motion.div>
  );
};
