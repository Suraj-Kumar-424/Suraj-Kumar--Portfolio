import { MouseEvent, ReactNode, useRef } from 'react';
import { motion } from 'motion/react';

interface Card3DProps {
  children: ReactNode;
  className?: string;
  glowColor?: string;
  maxTilt?: number;
  delay?: number;
  float?: boolean;
  onClick?: () => void;
}

export default function Card3D({
  children,
  className = '',
  glowColor = '#00d4ff',
  maxTilt = 8,
  delay = 0,
  float = false,
  onClick,
}: Card3DProps) {
  const cardRef = useRef<HTMLDivElement>(null);

  const handleMouseMove = (e: MouseEvent<HTMLDivElement>) => {
    const el = cardRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;

    const target = e.target as HTMLElement | null;
    const isInteractive = Boolean(target?.closest('button, a, input, textarea, select, label'));
    const dampen = isInteractive ? 0.2 : 1;

    const rotateY = (px - 0.5) * maxTilt * 2 * dampen;
    const rotateX = (0.5 - py) * maxTilt * 2 * dampen;

    el.style.setProperty('--rx', `${rotateX.toFixed(2)}deg`);
    el.style.setProperty('--ry', `${rotateY.toFixed(2)}deg`);
    el.style.setProperty('--ty', isInteractive ? '-2px' : '-5px');
    el.style.setProperty('--gx', `${(px * 100).toFixed(1)}%`);
    el.style.setProperty('--gy', `${(py * 100).toFixed(1)}%`);
    el.style.setProperty('--glow-opacity', '1');
  };

  const handleMouseLeave = () => {
    const el = cardRef.current;
    if (!el) return;
    el.style.setProperty('--rx', '0deg');
    el.style.setProperty('--ry', '0deg');
    el.style.setProperty('--ty', '0px');
    el.style.setProperty('--glow-opacity', '0');
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.1 }}
      transition={{ duration: 0.45, delay, ease: [0.16, 1, 0.3, 1] }}
      style={{ perspective: 1100 }}
      className={float ? 'card-3d-float' : undefined}
    >
      <div
        ref={cardRef}
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
        onClick={onClick}
        className={`card-3d ${className}`}
        style={{ ['--card-glow' as string]: glowColor }}
      >
        {/* Dynamic pointer-tracking 3D specular highlight */}
        <div
          aria-hidden="true"
          className="card-3d-spotlight pointer-events-none absolute inset-0 rounded-[inherit] transition-opacity duration-300 z-0"
        />
        {/* Animated subtle shimmer edge */}
        <div aria-hidden="true" className="card-3d-sheen pointer-events-none rounded-[inherit]" />
        <div className="relative z-10 h-full card-3d-inner">{children}</div>
      </div>
    </motion.div>
  );
}
