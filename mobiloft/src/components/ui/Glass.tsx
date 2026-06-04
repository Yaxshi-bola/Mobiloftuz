import { motion, type HTMLMotionProps } from 'framer-motion';
import { type ReactNode } from 'react';
import { cn } from '../../lib/util';

interface GlassProps extends HTMLMotionProps<'div'> {
  children: ReactNode;
  className?: string;
  strong?: boolean;
  iridescentBorder?: boolean;
}

export const Glass = ({
  children,
  className,
  strong,
  iridescentBorder,
  ...rest
}: GlassProps) => {
  return (
    <motion.div
      className={cn(
        'relative rounded-3xl',
        strong ? 'glass-strong' : 'glass',
        className
      )}
      {...rest}
    >
      {iridescentBorder && (
        <div
          className="absolute inset-0 rounded-3xl pointer-events-none"
          style={{
            background:
              'linear-gradient(135deg, #b48bff 0%, #7ee6ff 25%, #a7ffd6 50%, #ffd98a 75%, #ff8ad1 100%)',
            backgroundSize: '200% 200%',
            animation: 'beam-flow 5s linear infinite',
            mask: 'linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0)',
            WebkitMask: 'linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0)',
            maskComposite: 'exclude',
            WebkitMaskComposite: 'xor',
            padding: 1,
            opacity: 0.6,
          }}
        />
      )}
      <div className="relative">{children}</div>
    </motion.div>
  );
};
