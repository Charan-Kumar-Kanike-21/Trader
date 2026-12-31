import React from 'react';
import { Candle } from '../types';
import { computeEMA, formatINR } from '../engine/tradingEngine';

interface PriceChartProps {
  candles: Candle[];
  entryLow: number;
  targetPrice: number;
  stopLossPrice: number;
  symbol: string;
}

export const PriceChart: React.FC<PriceChartProps> = ({
  candles,
  entryLow,
  targetPrice,
  stopLossPrice,
  symbol,
}) => {
  const width = 680;
  const height = 240;
  const padLeft = 14;
  const padRight = 78;
  const padTop = 18;
  const padBottom = 26;

  const closes = candles.map((c) => c.close);
  const ema9 = computeEMA(closes, 9);
  const ema21 = computeEMA(closes, 21);

  const allPrices = [
    ...candles.map((c) => c.high),
    ...candles.map((c) => c.low),
    targetPrice,
    stopLossPrice,
    entryLow,
  ];
  const minPrice = Math.min(...allPrices) * 0.992;
  const maxPrice = Math.max(...allPrices) * 1.008;
  const span = Math.max(1, maxPrice - minPrice);

  const plotW = width - padLeft - padRight;
  const plotH = height - padTop - padBottom;

  const xAt = (i: number) =>
    padLeft + (i / Math.max(1, candles.length - 1)) * plotW;
  const yAt = (price: number) =>
    padTop + ((maxPrice - price) / span) * plotH;

  const linePath = (vals: number[]) =>
    vals
      .map((v, i) => `${i === 0 ? 'M' : 'L'} ${xAt(i).toFixed(1)} ${yAt(v).toFixed(1)}`)
      .join(' ');

  const areaPath = `${linePath(closes)} L ${xAt(closes.length - 1).toFixed(1)} ${(padTop + plotH).toFixed(1)} L ${xAt(0).toFixed(1)} ${(padTop + plotH).toFixed(1)} Z`;

  const yTarget = yAt(targetPrice);
  const yStop = yAt(stopLossPrice);
  const yCurrent = yAt(closes[closes.length - 1]);

  return (
    <div style={{ width: '100%', overflowX: 'auto' }}>
      <svg
        viewBox={`0 0 ${width} ${height}`}
        style={{ width: '100%', minWidth: 320, height: 'auto', display: 'block' }}
        role="img"
        aria-label={`${symbol} price and EMA indicator chart`}
      >
        <defs>
          <linearGradient id="priceFill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#38bdf8" stopOpacity="0.28" />
            <stop offset="100%" stopColor="#38bdf8" stopOpacity="0.01" />
          </linearGradient>
        </defs>

        {/* Horizontal grid */}
        {[0, 0.25, 0.5, 0.75, 1].map((t, idx) => {
          const y = padTop + t * plotH;
          const p = maxPrice - t * span;
          return (
            <g key={idx}>
              <line
                x1={padLeft}
                y1={y}
                x2={width - padRight}
                y2={y}
                stroke="rgba(148,163,184,0.1)"
                strokeDasharray="3 4"
              />
              <text
                x={width - padRight + 6}
                y={y + 4}
                fill="#64748b"
                fontSize="10"
                fontFamily="monospace"
              >
                {formatINR(p, p < 500 ? 1 : 0)}
              </text>
            </g>
          );
        })}

        {/* Target line */}
        <line
          x1={padLeft}
          y1={yTarget}
          x2={width - padRight}
          y2={yTarget}
          stroke="#10b981"
          strokeDasharray="5 4"
          strokeWidth="1.4"
        />
        <text x={padLeft + 4} y={Math.max(12, yTarget - 4)} fill="#6ee7b7" fontSize="10" fontWeight="600">
          Target {formatINR(targetPrice, 1)}
        </text>

        {/* Stop-loss line */}
        <line
          x1={padLeft}
          y1={yStop}
          x2={width - padRight}
          y2={yStop}
          stroke="#f43f5e"
          strokeDasharray="5 4"
          strokeWidth="1.4"
        />
        <text x={padLeft + 4} y={Math.min(padTop + plotH - 4, yStop + 12)} fill="#fda4af" fontSize="10" fontWeight="600">
          Stop-Loss {formatINR(stopLossPrice, 1)}
        </text>

        {/* Price Area & Line */}
        <path d={areaPath} fill="url(#priceFill)" />
        <path d={linePath(ema21)} fill="none" stroke="#f59e0b" strokeWidth="1.6" opacity="0.85" />
        <path d={linePath(ema9)} fill="none" stroke="#a855f7" strokeWidth="1.6" opacity="0.9" />
        <path d={linePath(closes)} fill="none" stroke="#38bdf8" strokeWidth="2.4" />

        {/* Current Dot */}
        <circle
          cx={xAt(closes.length - 1)}
          cy={yCurrent}
          r="4.5"
          fill="#38bdf8"
          stroke="#0f172a"
          strokeWidth="2"
        />

        {/* X-Axis dates */}
        {[0, Math.floor(candles.length / 2), candles.length - 1].map((idx) => (
          <text
            key={idx}
            x={xAt(idx)}
            y={height - 6}
            textAnchor={idx === 0 ? 'start' : idx === candles.length - 1 ? 'end' : 'middle'}
            fill="#64748b"
            fontSize="10"
          >
            {candles[idx]?.day}
          </text>
        ))}
      </svg>

      <div
        style={{
          display: 'flex',
          gap: 14,
          flexWrap: 'wrap',
          fontSize: '0.76rem',
          color: '#94a3b8',
          marginTop: 6,
        }}
      >
        <span style={{ color: '#38bdf8' }}>━ Price</span>
        <span style={{ color: '#a855f7' }}>━ EMA 9</span>
        <span style={{ color: '#f59e0b' }}>━ EMA 21</span>
        <span style={{ color: '#6ee7b7' }}>┄ Target Zone</span>
        <span style={{ color: '#fda4af' }}>┄ Stop-Loss</span>
      </div>
    </div>
  );
};
