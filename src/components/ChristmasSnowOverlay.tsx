'use client';

import React, { useEffect, useState } from 'react';
import { Sparkles, Snowflake, EyeOff } from 'lucide-react';

interface Particle {
  id: number;
  kind: 'flake' | 'crystal' | 'bokeh';
  left: number;
  size: number;
  duration: number;
  delay: number;
  drift: number;
  opacity: number;
  tint: 'snow' | 'ice' | 'gold';
}

const BULB_COLORS = [
  '#ef4444', // đỏ Noel
  '#10b981', // xanh thông
  '#f59e0b', // vàng ấm
  '#e0f2fe', // trắng băng
  '#ef4444',
  '#f59e0b',
  '#10b981',
];

export default function ChristmasSnowOverlay() {
  const [enabled, setEnabled] = useState(true);
  const [particles, setParticles] = useState<Particle[]>([]);

  useEffect(() => {
    const list: Particle[] = Array.from({ length: 54 }, (_, i) => {
      const kind: Particle['kind'] =
        i % 7 === 0 ? 'crystal' : i % 3 === 0 ? 'bokeh' : 'flake';
      const tint: Particle['tint'] =
        kind === 'bokeh' && i % 2 === 0
          ? 'gold'
          : i % 5 === 0
            ? 'ice'
            : 'snow';

      return {
        id: i,
        kind,
        left: (i * 1.89 + (i % 4) * 0.7) % 100,
        size:
          kind === 'crystal'
            ? 14 + (i % 3) * 5
            : kind === 'bokeh'
              ? 4 + (i % 3) * 2.5
              : 5 + (i % 4) * 2,
        duration: kind === 'crystal' ? 11 + (i % 5) * 2 : 8 + (i % 7) * 1.8,
        delay: -(i % 12) * 1.25,
        drift: (i % 2 === 0 ? 1 : -1) * (18 + (i % 5) * 12),
        opacity:
          kind === 'bokeh'
            ? 0.45 + (i % 3) * 0.18
            : 0.65 + (i % 4) * 0.1,
        tint,
      };
    });
    setParticles(list);
  }, []);

  return (
    <>
      <style jsx global>{`
        @keyframes ptSnowDrift {
          0% {
            transform: translate3d(0, -12vh, 0) rotate(0deg);
          }
          50% {
            transform: translate3d(var(--drift, 24px), 50vh, 0) rotate(180deg);
          }
          100% {
            transform: translate3d(calc(var(--drift, 24px) * -0.4), 112vh, 0) rotate(360deg);
          }
        }

        @keyframes ptBulbTwinkle {
          0%, 100% {
            opacity: 0.45;
            transform: scale(0.92);
          }
          50% {
            opacity: 1;
            transform: scale(1.12);
          }
        }

        .pt-particle {
          position: fixed;
          top: -12vh;
          pointer-events: none;
          will-change: transform;
          animation: ptSnowDrift var(--dur, 10s) linear var(--delay, 0s) infinite;
        }

        .pt-bulb {
          width: 9px;
          height: 12px;
          border-radius: 9999px;
          animation: ptBulbTwinkle 2.2s ease-in-out infinite;
        }
      `}</style>

      {enabled && (
        <div
          aria-hidden="true"
          className="fixed inset-0 z-[9990] overflow-hidden pointer-events-none select-none"
        >
          {/* Dây đèn Noel mảnh chạy dọc mép trên */}
          <div className="relative flex w-full items-start justify-between px-3">
            <div className="pointer-events-none absolute inset-x-0 top-0 h-[2px] bg-slate-900/20" />
            {Array.from({ length: 28 }, (_, i) => {
              const color = BULB_COLORS[i % BULB_COLORS.length];
              return (
                <div key={i} className="flex flex-col items-center">
                  <span className="h-2 w-[1.5px] bg-slate-700/50" />
                  <span
                    className="pt-bulb"
                    style={{
                      backgroundColor: color,
                      boxShadow: `0 2px 10px ${color}, 0 0 4px #ffffff`,
                      animationDelay: `${(i % 6) * 0.32}s`,
                    }}
                  />
                </div>
              );
            })}
          </div>

          {/* Ánh sáng Noel dịu nhẹ ở 2 góc trên */}
          <div
            className="absolute -top-24 -left-24 h-64 w-64 rounded-full blur-3xl opacity-25"
            style={{ background: 'radial-gradient(circle, #dc2626, transparent 70%)' }}
          />
          <div
            className="absolute -top-24 -right-24 h-64 w-64 rounded-full blur-3xl opacity-25"
            style={{ background: 'radial-gradient(circle, #059669, transparent 70%)' }}
          />

          {/* Tuyết 6 cánh + bụi sáng lấp lánh */}
          {particles.map((p) => (
            <div
              key={p.id}
              className="pt-particle"
              style={
                {
                  left: `${p.left}%`,
                  opacity: p.opacity,
                  '--dur': `${p.duration}s`,
                  '--delay': `${p.delay}s`,
                  '--drift': `${p.drift}px`,
                } as React.CSSProperties
              }
            >
              {p.kind === 'crystal' ? (
                <svg
                  width={p.size}
                  height={p.size}
                  viewBox="0 0 24 24"
                  fill="none"
                  className="drop-shadow-[0_1px_3px_rgba(15,23,42,0.22)]"
                >
                  <path
                    d="M12 2V22M2 12H22M4.93 4.93L19.07 19.07M19.07 4.93L4.93 19.07M12 2L9.5 4.5M12 2L14.5 4.5M12 22L9.5 19.5M12 22L14.5 19.5M2 12L4.5 9.5M2 12L4.5 14.5M22 12L19.5 9.5M22 12L19.5 14.5"
                    stroke="#ffffff"
                    strokeWidth="1.6"
                    strokeLinecap="round"
                  />
                </svg>
              ) : p.kind === 'bokeh' ? (
                <span
                  className="block rounded-full"
                  style={{
                    width: `${p.size}px`,
                    height: `${p.size}px`,
                    background:
                      p.tint === 'gold'
                        ? 'radial-gradient(circle, #fef08a 0%, #f59e0b 75%, transparent 100%)'
                        : 'radial-gradient(circle, #ffffff 0%, #bae6fd 80%, transparent 100%)',
                    boxShadow:
                      p.tint === 'gold'
                        ? '0 0 10px rgba(245, 158, 11, 0.7)'
                        : '0 0 8px rgba(255, 255, 255, 0.9)',
                  }}
                />
              ) : (
                <span
                  className="block rounded-full"
                  style={{
                    width: `${p.size}px`,
                    height: `${p.size}px`,
                    background:
                      p.tint === 'ice'
                        ? 'radial-gradient(circle at 35% 35%, #ffffff, #e0f2fe)'
                        : '#ffffff',
                    boxShadow: '0 1px 4px rgba(15, 23, 42, 0.18), 0 0 6px rgba(255, 255, 255, 0.95)',
                  }}
                />
              )}
            </div>
          ))}
        </div>
      )}

      {/* Nút điều khiển Noel gọn ở góc dưới bên trái (không che icon hệ thống) */}
      <div className="fixed bottom-4 left-4 z-[9995] flex items-center gap-2 rounded-full border border-amber-200/80 bg-slate-900/85 px-3.5 py-1.5 text-[11px] font-semibold text-amber-50 shadow-xl backdrop-blur-md">
        <Sparkles className="h-3.5 w-3.5 text-amber-300" />
        <span className="tracking-wide">Noel 24/12</span>
        <button
          type="button"
          onClick={() => setEnabled((v) => !v)}
          className="inline-flex items-center gap-1 rounded-full bg-white/15 px-2.5 py-0.5 text-[10px] font-bold text-white transition hover:bg-white/25"
        >
          {enabled ? (
            <>
              <EyeOff className="h-3 w-3" /> Ẩn
            </>
          ) : (
            <>
              <Snowflake className="h-3 w-3" /> Bật tuyết
            </>
          )}
        </button>
      </div>
    </>
  );
}