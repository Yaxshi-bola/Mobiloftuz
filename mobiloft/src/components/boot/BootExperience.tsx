import { motion, AnimatePresence } from 'framer-motion';
import { useEffect, useState } from 'react';
import { useApp } from '../../store';

const PARTICLES = Array.from({ length: 32 }, (_, i) => i);

export const BootExperience = () => {
  const booted = useApp((s) => s.booted);
  const setBoot = useApp((s) => s.setBoot);
  const setBootComplete = useApp((s) => s.setBootComplete);
  const [stage, setStage] = useState<'orb' | 'reveal' | 'fade'>('orb');

  useEffect(() => {
    if (!booted) return;
    const t1 = setTimeout(() => setStage('reveal'), 1100);
    const t2 = setTimeout(() => setStage('fade'), 1500);
    const t3 = setTimeout(() => {
      setBootComplete(true);
    }, 1700);
    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
      clearTimeout(t3);
    };
  }, [booted, setBootComplete]);

  // start boot automatically once mounted
  useEffect(() => {
    const t = setTimeout(() => setBoot(true), 120);
    return () => clearTimeout(t);
  }, [setBoot]);

  return (
    <AnimatePresence>
      {!useApp.getState().bootComplete && (
        <motion.div
          className="fixed inset-0 z-[200] flex flex-col items-center justify-center overflow-hidden"
          style={{ background: '#020204' }}
          initial={{ opacity: 1 }}
          exit={{
            opacity: 0,
            scale: 1.05,
            filter: 'blur(20px)',
            transition: { duration: 0.7, ease: [0.22, 1, 0.36, 1] },
          }}
        >
          {/* ambient volumetric fog */}
          <div
            className="absolute inset-0 pointer-events-none"
            style={{
              background:
                'radial-gradient(800px 600px at 50% 50%, rgba(59,109,255,0.18) 0%, transparent 60%), radial-gradient(600px 400px at 50% 30%, rgba(180,139,255,0.15) 0%, transparent 60%)',
            }}
          />

          {/* iridescent orbital particles */}
          {PARTICLES.map((i) => {
            const angle = (i / PARTICLES.length) * Math.PI * 2;
            const r = 200 + (i % 4) * 40;
            const x = Math.cos(angle) * r;
            const y = Math.sin(angle) * r;
            const colors = ['#b48bff', '#7ee6ff', '#a7ffd6', '#ffd98a', '#ff8ad1'];
            return (
              <motion.span
                key={i}
                className="absolute rounded-full"
                style={{
                  width: 3 + (i % 3),
                  height: 3 + (i % 3),
                  left: `calc(50% + ${x}px)`,
                  top: `calc(50% + ${y}px)`,
                  background: colors[i % colors.length],
                  boxShadow: `0 0 12px ${colors[i % colors.length]}`,
                }}
                initial={{ opacity: 0, scale: 0 }}
                animate={{
                  opacity: [0, 1, 0.6, 1, 0.4],
                  scale: [0, 1, 1.2, 1, 0.8],
                }}
                transition={{ duration: 2, delay: i * 0.02, repeat: Infinity }}
              />
            );
          })}

          {/* Titanium Orb */}
          <motion.div
            className="relative w-44 h-44 sm:w-52 sm:h-52"
            initial={{ scale: 0.4, opacity: 0 }}
            animate={
              stage === 'orb'
                ? { scale: 1, opacity: 1 }
                : stage === 'reveal'
                  ? { scale: 1.1, opacity: 1 }
                  : { scale: 50, opacity: 0 }
            }
            transition={{ duration: stage === 'orb' ? 0.9 : 0.6, ease: [0.22, 1, 0.36, 1] }}
          >
            {/* glow halo */}
            <div
              className="absolute inset-0 rounded-full"
              style={{
                background:
                  'radial-gradient(circle at 30% 30%, rgba(180,139,255,0.7), rgba(59,109,255,0.4) 30%, transparent 60%)',
                filter: 'blur(20px)',
              }}
            />
            {/* titanium body */}
            <div
              className="absolute inset-0 rounded-full overflow-hidden"
              style={{
                background:
                  'radial-gradient(circle at 30% 25%, #f6f7fb 0%, #c7c9d6 25%, #73768b 55%, #3a3d4f 85%)',
                boxShadow:
                  'inset 0 0 60px rgba(0,0,0,0.5), 0 30px 80px -20px rgba(59,109,255,0.4), 0 0 100px rgba(180,139,255,0.3)',
              }}
            >
              {/* iridescent sweep */}
              <motion.div
                className="absolute inset-0"
                style={{
                  background:
                    'conic-gradient(from 0deg, transparent 0%, rgba(180,139,255,0.5) 25%, transparent 50%, rgba(126,230,255,0.4) 75%, transparent 100%)',
                  mixBlendMode: 'overlay',
                }}
                animate={{ rotate: 360 }}
                transition={{ duration: 4, repeat: Infinity, ease: 'linear' }}
              />
              {/* highlight */}
              <div
                className="absolute"
                style={{
                  top: '12%',
                  left: '20%',
                  width: '40%',
                  height: '25%',
                  borderRadius: '50%',
                  background:
                    'radial-gradient(ellipse, rgba(255,255,255,0.85) 0%, rgba(255,255,255,0) 70%)',
                  filter: 'blur(4px)',
                }}
              />
              {/* M monogram */}
              <div className="absolute inset-0 flex items-center justify-center">
                <span
                  style={{
                    fontFamily: '-apple-system, SF Pro Display, Inter, sans-serif',
                    fontWeight: 700,
                    fontSize: 72,
                    background: 'linear-gradient(180deg, #fff 0%, #c7c9d6 100%)',
                    WebkitBackgroundClip: 'text',
                    backgroundClip: 'text',
                    color: 'transparent',
                    letterSpacing: '0.02em',
                    textShadow: '0 0 30px rgba(255,255,255,0.3)',
                  }}
                >
                  M
                </span>
              </div>
            </div>
            {/* outer rim */}
            <div
              className="absolute inset-0 rounded-full pointer-events-none"
              style={{
                background:
                  'conic-gradient(from 90deg, transparent 0%, rgba(180,139,255,0.6) 25%, transparent 50%, rgba(126,230,255,0.5) 75%, transparent 100%)',
                mask: 'radial-gradient(circle, transparent 65%, #000 67%, #000 70%, transparent 72%)',
                WebkitMask:
                  'radial-gradient(circle, transparent 65%, #000 67%, #000 70%, transparent 72%)',
                opacity: 0.7,
                animation: 'spin 6s linear infinite',
              }}
            />
          </motion.div>

          {/* Wordmark */}
          <motion.div
            className="mt-12 flex flex-col items-center"
            initial={{ opacity: 0, y: 20 }}
            animate={
              stage === 'orb'
                ? { opacity: 1, y: 0 }
                : { opacity: stage === 'fade' ? 0 : 1, y: 0 }
            }
            transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
          >
            <h1
              style={{
                fontSize: 28,
                fontWeight: 600,
                letterSpacing: '0.25em',
                background:
                  'linear-gradient(135deg, #b48bff 0%, #7ee6ff 50%, #a7ffd6 100%)',
                WebkitBackgroundClip: 'text',
                backgroundClip: 'text',
                color: 'transparent',
                textShadow: '0 0 40px rgba(180,139,255,0.3)',
              }}
            >
              MOBILOFT
            </h1>
            <motion.p
              className="mt-3 text-titanium-300"
              style={{ fontSize: 13, letterSpacing: '0.2em' }}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.4, duration: 0.6 }}
            >
              Xush kelibsiz
            </motion.p>
          </motion.div>

          {/* loading beam */}
          <motion.div
            className="absolute bottom-[20%] left-1/2 -translate-x-1/2 w-40 h-px"
            style={{
              background:
                'linear-gradient(90deg, transparent 0%, rgba(180,139,255,0.8) 50%, transparent 100%)',
            }}
            initial={{ scaleX: 0 }}
            animate={{ scaleX: stage === 'orb' ? 1 : 1.2 }}
            transition={{ duration: 1, ease: 'easeInOut' }}
          />
        </motion.div>
      )}
    </AnimatePresence>
  );
};
