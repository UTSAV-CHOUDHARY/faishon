import React, { useRef, useState } from 'react';

interface ThreeDTiltCardProps {
  children: React.ReactNode;
  className?: string;
  intensity?: number;
  floatSlow?: boolean;
}

export const ThreeDTiltCard: React.FC<ThreeDTiltCardProps> = ({
  children,
  className = '',
  intensity = 6,
  floatSlow = false,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [tilt, setTilt] = useState({ rx: 0, ry: 0, tz: 0, glowX: 50, glowY: 50, active: false });

  const prefersReducedMotion =
    typeof window !== 'undefined' &&
    window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (prefersReducedMotion || !containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width;
    const y = (e.clientY - rect.top) / rect.height;
    const ry = (x - 0.5) * intensity * 2;
    const rx = (0.5 - y) * intensity * 2;
    setTilt({
      rx,
      ry,
      tz: 8,
      glowX: Math.round(x * 100),
      glowY: Math.round(y * 100),
      active: true,
    });
  };

  const handleMouseLeave = () => {
    setTilt({ rx: 0, ry: 0, tz: 0, glowX: 50, glowY: 50, active: false });
  };

  return (
    <div
      ref={containerRef}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className={`perspective-1000 ${floatSlow ? 'animate-float-gentle' : ''} ${className}`}
    >
      <div
        className="relative w-full h-full transition-transform duration-200 ease-out will-change-transform"
        style={{
          transform: prefersReducedMotion
            ? undefined
            : `rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg) translateZ(${tilt.tz}px)`,
        }}
      >
        {tilt.active && !prefersReducedMotion && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 rounded-[inherit] z-10 transition-opacity duration-200"
            style={{
              background: `radial-gradient(circle at ${tilt.glowX}% ${tilt.glowY}%, rgba(255,255,255,0.18) 0%, rgba(255,255,255,0) 60%)`,
            }}
          />
        )}
        {children}
      </div>
    </div>
  );
};
