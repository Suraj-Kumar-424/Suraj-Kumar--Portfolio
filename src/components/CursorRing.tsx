import { useEffect, useRef } from 'react';

export default function CursorRing() {
  const ringRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const isCoarsePointer = window.matchMedia('(pointer: coarse)').matches;
    const el = ringRef.current;
    if (!el || prefersReduced || isCoarsePointer) {
      if (el) el.style.display = 'none';
      return;
    }

    let width = window.innerWidth;
    let height = window.innerHeight;

    const handleMove = (e: MouseEvent) => {
      const x = e.clientX;
      const y = e.clientY;
      const rotX = (y / height - 0.5) * 20;
      const rotY = (x / width - 0.5) * 20;
      el.style.opacity = '1';
      el.style.transform = `translate3d(${x}px, ${y}px, 0) rotateX(${rotX}deg) rotateY(${rotY}deg)`;
    };

    const handleResize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
    };

    const handleTouch = () => {
      el.style.display = 'none';
    };

    window.addEventListener('mousemove', handleMove, { passive: true });
    window.addEventListener('resize', handleResize);
    window.addEventListener('touchstart', handleTouch, { once: true });

    return () => {
      window.removeEventListener('mousemove', handleMove);
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('touchstart', handleTouch);
    };
  }, []);

  return <div ref={ringRef} aria-hidden="true" className="cursor-ring opacity-0" />;
}
