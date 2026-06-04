import { motion, useMotionValue, useSpring, useTransform } from 'framer-motion';
import { useRef, useState } from 'react';

export const HeroOrb = () => {
  const ref = useRef<HTMLDivElement>(null);
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const sx = useSpring(x, { stiffness: 80, damping: 20 });
  const sy = useSpring(y, { stiffness: 80, damping: 20 });
  const rotateX = useTransform(sy, [-100, 100], [12, -12]);
  const rotateY = useTransform(sx, [-100, 100], [-12, 12]);
  const lightX = useTransform(sx, [-100, 100], [30, 70]);
  const lightY = useTransform(sy, [-100, 100], [20, 40]);

  const [hover, setHover] = useState(false);

  const handleMove = (e: React.MouseEvent | React.TouchEvent) => {
    if (!ref.current) return;
    const rect = ref.current.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    const clientX = 'touches' in e ? e.touches[0].clientX : e.clientX;
    const clientY = 'touches' in e ? e.touches[0].clientY : e.clientY;
    x.set(clientX - cx);
    y.set(clientY - cy);
  };

  const reset = () => {
    x.set(0);
    y.set(0);
    setHover(false);
  };

  return (
    <div
      ref={ref}
      onMouseMove={handleMove}
      onMouseLeave={reset}
      onTouchMove={handleMove}
      onTouchEnd={reset}
      onMouseEnter={() => setHover(true)}
      className="relative w-full h-[280px] sm:h-[340px] flex items-center justify-center perspective-1000"
    >
      {/* ambient glow halo */}
      <motion.div
        className="absolute"
        style={{
          width: 320,
          height: 320,
          borderRadius: '50%',
          background:
            'radial-gradient(circle, rgba(59,109,255,0.35) 0%, rgba(180,139,255,0.2) 30%, transparent 70%)',
          filter: 'blur(40px)',
        }}
        animate={{ scale: [1, 1.08, 1] }}
        transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut' }}
      />

      {/* particles */}
      {Array.from({ length: 12 }).map((_, i) => {
        const angle = (i / 12) * Math.PI * 2;
        const r = 130 + (i % 3) * 18;
        const colors = ['#b48bff', '#7ee6ff', '#a7ffd6', '#ffd98a'];
        return (
          <motion.span
            key={i}
            className="absolute rounded-full"
            style={{
              width: 3,
              height: 3,
              left: '50%',
              top: '50%',
              background: colors[i % colors.length],
              boxShadow: `0 0 10px ${colors[i % colors.length]}`,
            }}
            animate={{
              x: [Math.cos(angle) * r, Math.cos(angle + Math.PI) * r, Math.cos(angle) * r],
              y: [Math.sin(angle) * r, Math.sin(angle + Math.PI) * r, Math.sin(angle) * r],
              opacity: [0.4, 1, 0.4],
            }}
            transition={{
              duration: 8 + (i % 3) * 2,
              repeat: Infinity,
              ease: 'easeInOut',
              delay: i * 0.2,
            }}
          />
        );
      })}

      {/* The orb */}
      <motion.div
        className="relative preserve-3d"
        style={{ rotateX, rotateY, width: 200, height: 200 }}
        animate={{ y: hover ? -6 : [0, -10, 0] }}
        transition={{
          duration: hover ? 0.3 : 6,
          repeat: hover ? 0 : Infinity,
          ease: 'easeInOut',
        }}
      >
        {/* depth shadow */}
        <div
          className="absolute -bottom-12 left-1/2 -translate-x-1/2"
          style={{
            width: 160,
            height: 30,
            background:
              'radial-gradient(ellipse, rgba(59,109,255,0.5) 0%, transparent 70%)',
            filter: 'blur(20px)',
            opacity: 0.6,
          }}
        />

        {/* glass body */}
        <div
          className="absolute inset-0 rounded-full overflow-hidden"
          style={{
            background:
              'radial-gradient(circle at 30% 25%, #f6f7fb 0%, #c7c9d6 18%, #73768b 50%, #1a1a28 90%)',
            boxShadow:
              'inset 0 0 80px rgba(0,0,0,0.5), 0 40px 80px -20px rgba(59,109,255,0.5), 0 0 120px rgba(180,139,255,0.4)',
          }}
        >
          {/* iridescent conic sweep */}
          <motion.div
            className="absolute inset-0"
            style={{
              background:
                'conic-gradient(from 0deg, transparent 0%, rgba(180,139,255,0.5) 20%, transparent 40%, rgba(126,230,255,0.4) 60%, transparent 80%, rgba(255,217,138,0.3) 100%)',
              mixBlendMode: 'overlay',
            }}
            animate={{ rotate: 360 }}
            transition={{ duration: 12, repeat: Infinity, ease: 'linear' }}
          />
          {/* follow-light highlight */}
          <motion.div
            className="absolute"
            style={{
              top: '10%',
              left: '15%',
              width: '40%',
              height: '20%',
              borderRadius: '50%',
              background:
                'radial-gradient(ellipse, rgba(255,255,255,0.95) 0%, rgba(255,255,255,0) 70%)',
              filter: 'blur(4px)',
              x: useTransform(lightX, (v) => `${v - 30}%`),
              y: useTransform(lightY, (v) => `${v - 20}%`),
            }}
          />
          {/* rim iridescent */}
          <div
            className="absolute inset-0 rounded-full pointer-events-none"
            style={{
              background:
                'conic-gradient(from 90deg, rgba(180,139,255,0) 0%, rgba(180,139,255,0.6) 25%, rgba(126,230,255,0) 50%, rgba(167,255,214,0.5) 75%, rgba(180,139,255,0) 100%)',
              mask: 'radial-gradient(circle, transparent 60%, #000 62%, #000 64%, transparent 66%)',
              WebkitMask:
                'radial-gradient(circle, transparent 60%, #000 62%, #000 64%, transparent 66%)',
              opacity: 0.8,
              animation: 'spin 8s linear infinite',
            }}
          />
          {/* M monogram */}
          <div className="absolute inset-0 flex items-center justify-center">
            <motion.span
              className="select-none"
              style={{
                fontFamily: '-apple-system, SF Pro Display, Inter, sans-serif',
                fontWeight: 700,
                fontSize: 90,
                background: 'linear-gradient(180deg, #fff 0%, #c7c9d6 60%, #73768b 100%)',
                WebkitBackgroundClip: 'text',
                backgroundClip: 'text',
                color: 'transparent',
                textShadow: '0 0 40px rgba(255,255,255,0.4)',
              }}
              animate={{ scale: [1, 1.04, 1] }}
              transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
            >
              M
            </motion.span>
          </div>
        </div>

        {/* floating reflection beneath */}
        <motion.div
          className="absolute -bottom-16 left-1/2 -translate-x-1/2"
          style={{
            width: 140,
            height: 14,
            background:
              'radial-gradient(ellipse, rgba(255,255,255,0.4) 0%, transparent 70%)',
            filter: 'blur(4px)',
          }}
          animate={{ opacity: [0.3, 0.6, 0.3], scaleX: [0.8, 1, 0.8] }}
          transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut' }}
        />
      </motion.div>
    </div>
  );
};
