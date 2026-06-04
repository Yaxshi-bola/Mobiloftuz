import { motion } from 'framer-motion';
import { Home, Search, Phone, Shield } from 'lucide-react';
import { useApp } from '../../store';
import type { DockTab } from '../../types';
import { haptic } from '../../lib/telegram';
import { cn } from '../../lib/util';

interface TabConfig {
  id: DockTab;
  label: string;
  icon: typeof Home;
  visible: (authPassed: boolean) => boolean;
}

const TABS: TabConfig[] = [
  { id: 'home', label: 'Bosh sahifa', icon: Home, visible: () => true },
  { id: 'search', label: 'Qidirish', icon: Search, visible: () => true },
  { id: 'contact', label: 'Aloqa', icon: Phone, visible: () => true },
  {
    id: 'admin',
    label: 'Admin',
    icon: Shield,
    visible: (authPassed) => authPassed,
  },
];

export const FloatingDock = () => {
  const activeTab = useApp((s) => s.activeTab);
  const setActiveTab = useApp((s) => s.setActiveTab);
  const authPassed = useApp((s) => s.authPassed);
  const openSearch = useApp((s) => s.openSearch);
  const visibleTabs = TABS.filter((t) => t.visible(authPassed));

  const handleClick = (id: DockTab) => {
    haptic('light');
    if (id === 'search') {
      openSearch(true);
      setActiveTab('home');
      return;
    }
    setActiveTab(id);
  };

  return (
    <div
      className="fixed left-0 right-0 z-50 flex justify-center pointer-events-none"
      style={{
        bottom: 'calc(env(safe-area-inset-bottom, 0px) + 18px)',
      }}
    >
      <motion.div
        initial={{ y: 80, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ delay: 0.6, duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
        className="pointer-events-auto relative"
      >
        {/* spotlight beam beneath */}
        <div
          className="absolute left-1/2 -translate-x-1/2"
          style={{
            bottom: -40,
            width: 220,
            height: 60,
            background:
              'radial-gradient(ellipse, rgba(59,109,255,0.35) 0%, transparent 70%)',
            filter: 'blur(20px)',
            pointerEvents: 'none',
          }}
        />
        <div
          className="relative glass-strong rounded-full px-2 py-2 flex items-center gap-1"
          style={{
            boxShadow:
              '0 30px 60px -20px rgba(0,0,0,0.85), 0 0 0 1px rgba(255,255,255,0.05) inset, 0 0 30px rgba(59,109,255,0.15)',
          }}
        >
          {visibleTabs.map((t) => {
            const Icon = t.icon;
            const isActive = activeTab === t.id;
            return (
              <DockItem
                key={t.id}
                active={isActive}
                onClick={() => handleClick(t.id)}
                icon={<Icon size={20} strokeWidth={2.2} />}
                label={t.label}
              />
            );
          })}

          {/* Royal Blue FAB */}
          <button
            onClick={() => {
              haptic('medium');
              openSearch(true);
              setActiveTab('home');
            }}
            className="relative ml-1 w-12 h-12 rounded-full flex items-center justify-center transition-transform active:scale-95"
            style={{
              background:
                'radial-gradient(circle at 30% 25%, #7aa2ff 0%, #3b6dff 50%, #0e3bd1 100%)',
              boxShadow:
                '0 0 0 1px rgba(255,255,255,0.2) inset, 0 0 20px rgba(59,109,255,0.7), 0 0 40px rgba(59,109,255,0.4), 0 8px 20px -5px rgba(0,0,0,0.5)',
            }}
            aria-label="Search"
          >
            {/* beam sweep */}
            <div
              className="absolute inset-0 rounded-full pointer-events-none"
              style={{
                background:
                  'linear-gradient(135deg, rgba(255,255,255,0.4) 0%, transparent 50%)',
              }}
            />
            <Search size={20} strokeWidth={2.6} className="text-white relative z-10" />
            {/* pulse ring */}
            <span
              className="absolute inset-0 rounded-full"
              style={{
                boxShadow: '0 0 0 0 rgba(59,109,255,0.6)',
                animation: 'pulse-ring 2.4s ease-out infinite',
              }}
            />
          </button>
        </div>
      </motion.div>
    </div>
  );
};

const DockItem = ({
  active,
  onClick,
  icon,
  label,
}: {
  active: boolean;
  onClick: () => void;
  icon: React.ReactNode;
  label: string;
}) => {
  return (
    <button
      onClick={onClick}
      className={cn(
        'relative w-11 h-11 rounded-full flex items-center justify-center transition-all',
        active && 'text-white'
      )}
    >
      {active && (
        <motion.div
          layoutId="dock-active"
          className="absolute inset-0 rounded-full"
          style={{
            background:
              'radial-gradient(circle at 30% 25%, rgba(122,162,255,0.45) 0%, rgba(59,109,255,0.25) 70%, transparent 100%)',
            boxShadow: '0 0 20px rgba(59,109,255,0.4)',
          }}
          transition={{ type: 'spring', stiffness: 400, damping: 30 }}
        />
      )}
      <span className="relative z-10 text-titanium-100">{icon}</span>
      <span className="sr-only">{label}</span>
    </button>
  );
};
