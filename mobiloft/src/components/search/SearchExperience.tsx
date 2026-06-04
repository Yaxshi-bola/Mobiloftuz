import { AnimatePresence, motion } from 'framer-motion';
import { Search as SearchIcon, X, Sparkles } from 'lucide-react';
import { useEffect, useMemo, useRef } from 'react';
import { useApp } from '../../store';
import { fuzzyIncludes, normalizePhone, phoneVariants } from '../../lib/phone';
import { haptic } from '../../lib/telegram';
import { translit } from '../../lib/translit';
import type { Order } from '../../types';
import { OrderResultCard } from '../order/OrderResultCard';

export const SearchExperience = () => {
  const open = useApp((s) => s.searchOpen);
  const openSearch = useApp((s) => s.openSearch);
  const setQuery = useApp((s) => s.setSearchQuery);
  const query = useApp((s) => s.searchQuery);
  const orders = useApp((s) => s.orders);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (open) {
      setTimeout(() => inputRef.current?.focus(), 200);
    } else {
      setQuery('');
    }
  }, [open, setQuery]);

  const results = useMemo(() => {
    if (!query.trim()) return [];
    const q = query.trim();
    const qCyr = translit(q);
    const phoneNorm = normalizePhone(q);

    const matches: { order: Order; score: number }[] = [];
    for (const o of orders) {
      let score = 0;
      const fields = [o.device, o.owner, o.order_id, o.model, o.customer_name, o.phone].filter(Boolean) as string[];
      // phone match
      if (phoneNorm) {
        const all = phoneVariants(o.phone ?? '').concat(phoneVariants(o.device ?? ''));
        if (all.some((v) => v.includes(phoneNorm))) score += 100;
      }
      // fuzzy across fields
      for (const f of fields) {
        if (fuzzyIncludes(f, q)) score += 30;
        if (qCyr && f.includes(qCyr)) score += 20;
        if (f.toLowerCase().includes(q.toLowerCase())) score += 25;
      }
      if (score > 0) matches.push({ order: o, score });
    }
    matches.sort((a, b) => b.score - a.score);
    return matches.slice(0, 8);
  }, [query, orders]);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="fixed inset-0 z-[150] flex flex-col"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.3 }}
        >
          {/* blurred glass background */}
          <motion.div
            className="absolute inset-0"
            initial={{ opacity: 0, backdropFilter: 'blur(0px)' }}
            animate={{ opacity: 1, backdropFilter: 'blur(40px)' }}
            exit={{ opacity: 0, backdropFilter: 'blur(0px)' }}
            style={{
              background:
                'radial-gradient(1000px 800px at 50% 0%, rgba(59,109,255,0.18) 0%, transparent 60%), radial-gradient(800px 600px at 50% 100%, rgba(180,139,255,0.15) 0%, transparent 60%), rgba(2,2,4,0.65)',
            }}
            onClick={() => openSearch(false)}
          />

          {/* content */}
          <motion.div
            className="relative z-10 flex flex-col h-full pt-[max(env(safe-area-inset-top,0px),20px)]"
            initial={{ y: 30, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 30, opacity: 0 }}
            transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
          >
            {/* search input */}
            <div className="px-5 pt-4">
              <div
                className="relative glass-strong rounded-2xl flex items-center gap-3 px-4 py-3 iridescent-border"
                style={{
                  boxShadow:
                    '0 0 0 1px rgba(255,255,255,0.06) inset, 0 20px 40px -20px rgba(59,109,255,0.4)',
                }}
              >
                <SearchIcon size={20} className="text-titanium-200" strokeWidth={2.2} />
                <input
                  ref={inputRef}
                  value={query}
                  onChange={(e) => {
                    haptic('selection');
                    setQuery(e.target.value);
                  }}
                  placeholder="Buyurtma, telefon yoki ism..."
                  className="flex-1 bg-transparent text-titanium-50 placeholder:text-titanium-400 outline-none"
                  style={{ fontSize: 16 }}
                  inputMode="search"
                  autoComplete="off"
                />
                {query ? (
                  <button
                    onClick={() => {
                      setQuery('');
                      haptic('light');
                    }}
                    className="w-7 h-7 rounded-full glass flex items-center justify-center"
                  >
                    <X size={14} className="text-titanium-200" />
                  </button>
                ) : (
                  <button
                    onClick={() => openSearch(false)}
                    className="px-2 py-1 rounded-lg text-titanium-300 text-xs glass"
                  >
                    Esc
                  </button>
                )}
              </div>

              {/* suggestion chips (only show when empty) */}
              {!query && (
                <motion.div
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="mt-5"
                >
                  <div className="flex items-center gap-2 mb-3">
                    <Sparkles size={14} className="text-iridescent-violet" />
                    <span className="text-titanium-300 text-xs uppercase tracking-widest2">
                      Tezkor qidiruv
                    </span>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {['+998 90 123 00 35', 'iPhone 15 Pro', 'Samsung S24', 'MacBook Air M2'].map(
                      (s) => (
                        <button
                          key={s}
                          onClick={() => {
                            haptic('selection');
                            setQuery(s);
                          }}
                          className="px-3 py-1.5 glass rounded-full text-titanium-100 text-xs"
                        >
                          {s}
                        </button>
                      )
                    )}
                  </div>
                </motion.div>
              )}
            </div>

            {/* results */}
            <div className="flex-1 overflow-y-auto px-5 pt-6 pb-32">
              {query && results.length === 0 && (
                <div className="flex flex-col items-center justify-center mt-20 text-center">
                  <div className="w-20 h-20 rounded-full glass flex items-center justify-center mb-4">
                    <SearchIcon size={28} className="text-titanium-300" />
                  </div>
                  <p className="text-titanium-200">Hech narsa topilmadi</p>
                  <p className="text-titanium-400 text-sm mt-1">
                    Boshqa raqam yoki ism bilan urinib koʻring
                  </p>
                </div>
              )}

              <AnimatePresence>
                {results.map((r, idx) => (
                  <motion.div
                    key={r.order.id}
                    initial={{ opacity: 0, y: 16 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -8 }}
                    transition={{ delay: idx * 0.05, duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
                    className="mb-3"
                  >
                    <OrderResultCard order={r.order} query={query} />
                  </motion.div>
                ))}
              </AnimatePresence>

              {query && results.length > 0 && (
                <div className="text-center text-titanium-400 text-xs mt-4">
                  {results.length} ta natija topildi
                </div>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

// Highlight matching text
export const Highlight = ({ text, query }: { text: string; query: string }) => {
  if (!query) return <>{text}</>;
  const q = query.trim();
  if (!q) return <>{text}</>;
  // Try phone match
  const phoneQ = normalizePhone(q);
  if (phoneQ) {
    const variants = phoneVariants(text);
    const matched = variants.find((v) => v.includes(phoneQ));
    if (matched) {
      const idx = matched.indexOf(phoneQ);
      return (
        <>
          {text.slice(0, idx)}
          <span className="text-iridescent-cyan font-semibold">{matched.slice(idx, idx + phoneQ.length)}</span>
          {text.slice(idx + phoneQ.length)}
        </>
      );
    }
  }
  // Plain substring highlight (case-insensitive)
  const lower = text.toLowerCase();
  const lq = q.toLowerCase();
  const idx = lower.indexOf(lq);
  if (idx >= 0) {
    return (
      <>
        {text.slice(0, idx)}
        <span className="text-iridescent-cyan font-semibold">
          {text.slice(idx, idx + q.length)}
        </span>
        {text.slice(idx + q.length)}
      </>
    );
  }
  // cyrillic transliterated
  const tq = translit(q);
  if (tq && tq !== q) {
    const ti = text.indexOf(tq);
    if (ti >= 0) {
      return (
        <>
          {text.slice(0, ti)}
          <span className="text-iridescent-cyan font-semibold">
            {text.slice(ti, ti + tq.length)}
          </span>
          {text.slice(ti + tq.length)}
        </>
      );
    }
  }
  return <>{text}</>;
};
