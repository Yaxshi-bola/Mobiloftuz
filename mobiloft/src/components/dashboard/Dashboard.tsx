import { motion, AnimatePresence } from 'framer-motion';
import {
  Search,
  Package,
  Sparkles,
  MapPin,
  PhoneCall,
  Clock,
  ChevronRight,
  TrendingUp,
} from 'lucide-react';
import { useApp } from '../../store';
import { HeroOrb } from './HeroOrb';
import { BentoCard } from '../ui/BentoCard';
import { useState, useEffect, useRef } from 'react';
import { haptic } from '../../lib/telegram';
import { translit } from '../../lib/translit';
import { OrderResultCard } from '../order/OrderResultCard';
import { OrderDetailSheet } from '../order/OrderDetailSheet';
import type { Order } from '../../types';
import { formatDate } from '../../lib/util';

export const Dashboard = () => {
  const openSearch = useApp((s) => s.openSearch);
  const setActiveTab = useApp((s) => s.setActiveTab);
  const orders = useApp((s) => s.orders);
  const promotions = useApp((s) => s.promotions);
  const loadOrders = useApp((s) => s.loadOrders);
  const loadPromotions = useApp((s) => s.loadPromotions);
  const [selected, setSelected] = useState<Order | null>(null);

  useEffect(() => {
    loadOrders();
    loadPromotions();
    // refresh every 30s
    const t = setInterval(() => {
      loadOrders();
      loadPromotions();
    }, 30000);
    return () => clearInterval(t);
  }, [loadOrders, loadPromotions]);

  const activeOrders = orders.filter((o) => o.status && o.status !== 'ready');
  const recent = orders.slice(0, 3);

  return (
    <div className="relative pb-32">
      {/* Greeting */}
      <div className="px-5 pt-2">
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1, duration: 0.6 }}
          className="flex items-center justify-between"
        >
          <div>
            <p className="text-titanium-300 text-xs uppercase tracking-widest2">
              MOBILOFT
            </p>
            <h1 className="text-titanium-50 text-2xl font-semibold mt-1">
              Xush kelibsiz
            </h1>
          </div>
          <div className="glass rounded-full px-3 py-1.5 flex items-center gap-1.5">
            <span
              className="w-1.5 h-1.5 rounded-full bg-iridescent-mint"
              style={{ boxShadow: '0 0 8px #a7ffd6' }}
            />
            <span className="text-titanium-200 text-[11px]">Online</span>
          </div>
        </motion.div>
      </div>

      {/* 3D Hero Orb */}
      <HeroOrb />

      {/* Wordmark brand with hidden admin gesture */}
      <AdminGesture />

      {/* Bento Grid */}
      <div className="px-5 grid grid-cols-6 gap-3">
        {/* Big search card */}
        <BentoCard
          tone="royal"
          size="lg"
          className="col-span-6"
          onClick={() => {
            haptic('medium');
            openSearch(true);
          }}
        >
          <div className="flex flex-col h-full justify-between">
            <div className="flex items-start justify-between">
              <div
                className="w-12 h-12 rounded-2xl flex items-center justify-center"
                style={{
                  background:
                    'radial-gradient(circle at 30% 25%, #7aa2ff 0%, #3b6dff 60%, #0e3bd1 100%)',
                  boxShadow: '0 0 24px rgba(59,109,255,0.5)',
                }}
              >
                <Search size={20} className="text-white" strokeWidth={2.5} />
              </div>
              <ChevronRight size={18} className="text-titanium-300" />
            </div>
            <div className="mt-6">
              <h2 className="text-titanium-50 text-xl font-semibold">
                Buyurtmani qidirish
              </h2>
              <p className="text-titanium-300 text-sm mt-1">
                Telefon raqam, ism yoki ID boʻyicha
              </p>
            </div>
          </div>
        </BentoCard>

        {/* Total orders */}
        <BentoCard
          tone="titanium"
          size="md"
          className="col-span-3"
          onClick={() => {
            haptic('light');
          }}
        >
          <div className="flex flex-col h-full justify-between">
            <div
              className="w-10 h-10 rounded-2xl glass flex items-center justify-center"
              style={{ boxShadow: '0 0 16px rgba(199,201,214,0.2)' }}
            >
              <Package size={18} className="text-titanium-100" />
            </div>
            <div>
              <div className="text-titanium-50 text-3xl font-semibold tabular-nums">
                {orders.length}
              </div>
              <p className="text-titanium-300 text-xs mt-0.5">Jami buyurtmalar</p>
            </div>
          </div>
        </BentoCard>

        {/* Active */}
        <BentoCard
          tone="mint"
          size="md"
          className="col-span-3"
          onClick={() => {
            haptic('light');
          }}
        >
          <div className="flex flex-col h-full justify-between">
            <div
              className="w-10 h-10 rounded-2xl flex items-center justify-center"
              style={{
                background:
                  'linear-gradient(135deg, rgba(167,255,214,0.25), rgba(167,255,214,0.05))',
                boxShadow: '0 0 16px rgba(167,255,214,0.3)',
              }}
            >
              <TrendingUp size={18} className="text-iridescent-mint" />
            </div>
            <div>
              <div className="text-titanium-50 text-3xl font-semibold tabular-nums">
                {activeOrders.length}
              </div>
              <p className="text-titanium-300 text-xs mt-0.5">Faol</p>
            </div>
          </div>
        </BentoCard>

        {/* Promotions - wide */}
        <BentoCard
          tone="iridescent"
          size="md"
          className="col-span-4"
          onClick={() => {
            haptic('light');
            setActiveTab('home');
          }}
        >
          <div className="flex flex-col h-full justify-between">
            <div className="flex items-start justify-between">
              <div
                className="w-10 h-10 rounded-2xl flex items-center justify-center"
                style={{
                  background:
                    'linear-gradient(135deg, rgba(180,139,255,0.4), rgba(126,230,255,0.2))',
                  boxShadow: '0 0 20px rgba(180,139,255,0.3)',
                }}
              >
                <Sparkles size={18} className="text-titanium-50" />
              </div>
              <span className="text-titanium-300 text-[10px] uppercase tracking-widest2">
                {promotions.length}
              </span>
            </div>
            <div>
              <h3 className="text-titanium-50 text-base font-semibold">Aksiyalar</h3>
              {promotions[0] ? (
                <p className="text-titanium-300 text-xs mt-1 line-clamp-2">
                  {translit(promotions[0].title)}
                </p>
              ) : (
                <p className="text-titanium-400 text-xs mt-1">Tez kunda yangi aksiyalar</p>
              )}
            </div>
          </div>
        </BentoCard>

        {/* Map */}
        <BentoCard
          tone="amber"
          size="md"
          className="col-span-2"
          onClick={() => {
            haptic('light');
            setActiveTab('contact');
          }}
        >
          <div className="flex flex-col h-full justify-between">
            <div
              className="w-10 h-10 rounded-2xl flex items-center justify-center"
              style={{
                background:
                  'linear-gradient(135deg, rgba(255,217,138,0.3), rgba(255,138,209,0.15))',
                boxShadow: '0 0 20px rgba(255,217,138,0.3)',
              }}
            >
              <MapPin size={18} className="text-iridescent-gold" />
            </div>
            <div>
              <h3 className="text-titanium-50 text-sm font-semibold">Xarita</h3>
              <p className="text-titanium-400 text-[10px] mt-0.5">Bizning joylashuv</p>
            </div>
          </div>
        </BentoCard>

        {/* Contact */}
        <BentoCard
          tone="royal"
          size="md"
          className="col-span-3"
          onClick={() => {
            haptic('light');
            setActiveTab('contact');
          }}
        >
          <div className="flex flex-col h-full justify-between">
            <div className="flex items-center justify-between">
              <div
                className="w-10 h-10 rounded-2xl flex items-center justify-center"
                style={{
                  background:
                    'linear-gradient(135deg, rgba(122,162,255,0.3), rgba(59,109,255,0.1))',
                  boxShadow: '0 0 16px rgba(59,109,255,0.3)',
                }}
              >
                <PhoneCall size={18} className="text-royal-400" />
              </div>
              <ChevronRight size={16} className="text-titanium-300" />
            </div>
            <div>
              <h3 className="text-titanium-50 text-base font-semibold">Aloqa</h3>
              <p className="text-titanium-300 text-xs mt-0.5">+998 90 123 00 35</p>
            </div>
          </div>
        </BentoCard>

        {/* Hours */}
        <BentoCard
          tone="titanium"
          size="md"
          className="col-span-3"
          onClick={() => {
            haptic('light');
            setActiveTab('contact');
          }}
        >
          <div className="flex flex-col h-full justify-between">
            <div
              className="w-10 h-10 rounded-2xl glass flex items-center justify-center"
            >
              <Clock size={18} className="text-titanium-100" />
            </div>
            <div>
              <h3 className="text-titanium-50 text-base font-semibold">Ish vaqti</h3>
              <p className="text-titanium-300 text-xs mt-0.5">09:00 — 21:00</p>
            </div>
          </div>
        </BentoCard>

        {/* Recent orders */}
        {recent.length > 0 && (
          <div className="col-span-6 mt-2">
            <div className="flex items-center justify-between mb-2 px-1">
              <h3 className="text-titanium-50 text-sm font-semibold">
                Soʻnggi buyurtmalar
              </h3>
              <span className="text-titanium-400 text-[11px]">
                {formatDate(orders[0]?.created_at)}
              </span>
            </div>
            <AnimatePresence>
              {recent.map((o, i) => (
                <motion.div
                  key={o.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.2 + i * 0.05, duration: 0.4 }}
                  className="mb-2"
                >
                  <OrderResultCard order={o} onClick={() => setSelected(o)} />
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        )}
      </div>

      <OrderDetailSheet order={selected} onClose={() => setSelected(null)} />
    </div>
  );
};

// Hidden admin gesture: long-press MOBILOFT wordmark for 3s
const AdminGesture = () => {
  const openAuth = useApp((s) => s.openAuth);
  const authPassed = useApp((s) => s.authPassed);
  const openAdmin = useApp((s) => s.openAdmin);
  const setActiveTab = useApp((s) => s.setActiveTab);
  const timer = useRef<number | null>(null);
  const [progress, setProgress] = useState(0);
  const [pressing, setPressing] = useState(false);

  const start = () => {
    if (authPassed) {
      openAdmin(true);
      setActiveTab('admin');
      haptic('heavy');
      return;
    }
    setPressing(true);
    haptic('light');
    const startTime = Date.now();
    const tick = () => {
      const elapsed = Date.now() - startTime;
      const p = Math.min(1, elapsed / 3000);
      setProgress(p);
      if (p >= 1) {
        setPressing(false);
        setProgress(0);
        haptic('success');
        openAuth(true);
        return;
      }
      timer.current = requestAnimationFrame(tick);
    };
    timer.current = requestAnimationFrame(tick);
  };

  const cancel = () => {
    if (timer.current) cancelAnimationFrame(timer.current);
    setPressing(false);
    setProgress(0);
  };

  return (
    <div className="px-5 mt-2">
      <button
        onMouseDown={start}
        onMouseUp={cancel}
        onMouseLeave={cancel}
        onTouchStart={start}
        onTouchEnd={cancel}
        className="relative w-full py-3 flex items-center justify-center select-none"
      >
        <span
          style={{
            letterSpacing: '0.25em',
            fontSize: 11,
            fontWeight: 600,
            color: pressing ? '#f6f7fb' : '#52556b',
            transition: 'color 0.3s',
          }}
        >
          MOBILOFT
        </span>
        {pressing && (
          <div
            className="absolute left-1/2 -translate-x-1/2 bottom-1 h-px"
            style={{
              width: `${progress * 100}%`,
              maxWidth: 120,
              background:
                'linear-gradient(90deg, #b48bff 0%, #7ee6ff 50%, #a7ffd6 100%)',
              boxShadow: '0 0 8px rgba(180,139,255,0.6)',
            }}
          />
        )}
      </button>
    </div>
  );
};
