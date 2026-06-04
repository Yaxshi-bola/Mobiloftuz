import { motion, type MotionProps } from 'framer-motion';
import { type ReactNode, useState } from 'react';
import { cn } from '../../lib/util';

type Tone = 'royal' | 'iridescent' | 'titanium' | 'mint' | 'amber';

const toneStyles: Record<Tone, { glow: string; accent: string; text: string; ring: string }> = {
  royal: {
    glow: 'rgba(59,109,255,0.45)',
    accent: '#7aa2ff',
    text: '#7aa2ff',
    ring: 'rgba(122,162,255,0.4)',
  },
  iridescent: {
    glow: 'rgba(180,139,255,0.4)',
    accent: '#b48bff',
    text: '#b48bff',
    ring: 'rgba(180,139,255,0.4)',
  },
  titanium: {
    glow: 'rgba(199,201,214,0.3)',
    accent: '#c7c9d6',
    text: '#c7c9d6',
    ring: 'rgba(199,201,214,0.3)',
  },
  mint: {
    glow: 'rgba(167,255,214,0.4)',
    accent: '#a7ffd6',
    text: '#a7ffd6',
    ring: 'rgba(167,255,214,0.4)',
  },
  amber: {
    glow: 'rgba(255,217,138,0.4)',
    accent: '#ffd98a',
    text: '#ffd98a',
    ring: 'rgba(255,217,138,0.4)',
  },
};

interface BentoCardProps extends Omit<MotionProps, 'children'> {
  children?: ReactNode;
  onClick?: () => void;
  tone?: Tone;
  className?: string;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  loading?: boolean;
  interactive?: boolean;
}

export const BentoCard = ({
  children,
  onClick,
  tone = 'royal',
  className,
  size = 'md',
  loading,
  interactive = true,
  ...rest
}: BentoCardProps) => {
  const [hover, setHover] = useState(false);
  const [press, setPress] = useState(false);
  const t = toneStyles[tone];

  return (
    <motion.button
      type="button"
      onClick={onClick}
      onMouseEnter={() => setHover(true)}
      onMouseLeave={() => {
        setHover(false);
        setPress(false);
      }}
      onMouseDown={() => setPress(true)}
      onMouseUp={() => setPress(false)}
      onTouchStart={() => setPress(true)}
      onTouchEnd={() => setPress(false)}
      className={cn(
        'group relative overflow-hidden text-left glass-strong rounded-3xl p-4 sm:p-5',
        'transition-shadow duration-300',
        interactive && 'cursor-pointer',
        size === 'sm' && 'min-h-[110px]',
        size === 'md' && 'min-h-[150px]',
        size === 'lg' && 'min-h-[190px]',
        size === 'xl' && 'min-h-[260px]',
        className
      )}
      style={{
        boxShadow: hover
          ? `0 0 0 1px ${t.ring} inset, 0 30px 60px -20px ${t.glow}, 0 20px 40px -20px rgba(0,0,0,0.6)`
          : '0 0 0 1px rgba(255,255,255,0.06) inset, 0 20px 40px -20px rgba(0,0,0,0.6)',
        transform: press ? 'scale(0.98)' : undefined,
        transition: 'box-shadow 0.4s ease, transform 0.2s ease',
      }}
      whileTap={interactive ? { scale: 0.98 } : undefined}
      {...rest}
    >
      {/* iridescent border on hover */}
      <motion.div
        className="absolute inset-0 rounded-3xl pointer-events-none"
        initial={false}
        animate={{ opacity: hover ? 1 : 0 }}
        transition={{ duration: 0.4 }}
        style={{
          background: `linear-gradient(135deg, ${t.accent}40 0%, transparent 50%, ${t.accent}30 100%)`,
          mask: 'linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0)',
          WebkitMask: 'linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0)',
          maskComposite: 'exclude',
          WebkitMaskComposite: 'xor',
          padding: 1,
        }}
      />

      {/* shimmer sweep */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            'linear-gradient(110deg, transparent 0%, transparent 40%, rgba(255,255,255,0.1) 50%, transparent 60%, transparent 100%)',
          transform: hover ? 'translateX(220%)' : 'translateX(-120%)',
          transition: 'transform 1.2s ease',
        }}
      />

      {/* content */}
      <div className="relative h-full w-full flex flex-col">
        {loading ? (
          <div className="flex-1 flex items-center justify-center">
            <div
              className="w-6 h-6 rounded-full border-2 border-white/10 border-t-white/60 animate-spin"
              style={{ animationDuration: '1s' }}
            />
          </div>
        ) : (
          children
        )}
      </div>
    </motion.button>
  );
};
