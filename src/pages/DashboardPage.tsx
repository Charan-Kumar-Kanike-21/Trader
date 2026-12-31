import React from 'react';
import {
  ArrowRight,
  BookOpen,
  Bot,
  Calculator,
  CheckSquare,
  ShieldCheck,
  TrendingUp,
  Wallet,
} from 'lucide-react';
import { BotSignal, PageId, PaperPosition } from '../types';
import { formatINR } from '../engine/tradingEngine';

interface DashboardPageProps {
  onNavigate: (page: PageId) => void;
  topSignals: BotSignal[];
  paperCash: number;
  positions: PaperPosition[];
  livePrices: Record<string, number>;
  checklistPct: number;
}

export const DashboardPage: React.FC<DashboardPageProps> = ({
  onNavigate,
  topSignals,
  paperCash,
  positions,
  livePrices,
  checklistPct,
}) => {
  const holdingsValue = positions.reduce(
    (sum, p) => sum + p.shares * (livePrices[p.symbol] || p.buyPrice),
    0
  );
  const totalPortfolio = paperCash + holdingsValue;

  const buySignals = topSignals.filter((s) => s.action === 'ACCUMULATE / BUY ZONE').slice(0, 3);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
      {/* Hero */}
      <div
        className="card"
        style={{
          background:
            'linear-gradient(135deg, rgba(16, 185, 129, 0.14), rgba(56, 189, 248, 0.12) 55%, rgba(15, 23, 42, 0.95))',
        }}
      >
        <div className="card-header" style={{ marginBottom: 10 }}>
          <div>
            <span className="pill sky" style={{ marginBottom: 8 }}>
              Website + Mobile App (PWA Ready)
            </span>
            <h2 style={{ margin: 0, fontSize: '1.45rem', letterSpacing: '-0.02em' }}>
              Welcome to Trader — Your Guided Trading Companion
            </h2>
            <p className="card-subtitle" style={{ maxWidth: 740 }}>
              Learn real-money trading step by step, inspect transparent technical strategy bots, calculate exact stock/Gold allocations for your budget, and practice safely with virtual cash.
            </p>
          </div>
        </div>

        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
          <button type="button" className="btn btn-primary" onClick={() => onNavigate('how-trading-works')}>
            <BookOpen size={16} /> 1. How Trading Works
          </button>
          <button type="button" className="btn btn-sky" onClick={() => onNavigate('steps-to-start')}>
            <CheckSquare size={16} /> 2. Steps to Start ({checklistPct}%)
          </button>
          <button type="button" className="btn" onClick={() => onNavigate('allocator')}>
            <Calculator size={16} /> Plan My Budget
          </button>
          <button type="button" className="btn" onClick={() => onNavigate('signals-bots')}>
            <Bot size={16} /> Strategy Bots
          </button>
        </div>
      </div>

      {/* KPI Row */}
      <div className="grid-4">
        <div className="stat-tile">
          <div className="stat-label">
            <span>Virtual Paper Portfolio</span>
            <Wallet size={15} color="#10b981" />
          </div>
          <div className="stat-value mono">{formatINR(totalPortfolio)}</div>
          <span style={{ fontSize: '0.78rem', color: '#94a3b8' }}>
            Cash: {formatINR(paperCash)} • {positions.length} open trades
          </span>
        </div>

        <div className="stat-tile">
          <div className="stat-label">
            <span>Onboarding Readiness</span>
            <CheckSquare size={15} color="#38bdf8" />
          </div>
          <div className="stat-value mono">{checklistPct}%</div>
          <span style={{ fontSize: '0.78rem', color: '#94a3b8' }}>
            Complete all 7 steps before real money
          </span>
        </div>

        <div className="stat-tile">
          <div className="stat-label">
            <span>Accumulate Signals (Bots)</span>
            <TrendingUp size={15} color="#10b981" />
          </div>
          <div className="stat-value mono">
            {topSignals.filter((s) => s.action === 'ACCUMULATE / BUY ZONE').length}
          </div>
          <span style={{ fontSize: '0.78rem', color: '#94a3b8' }}>
            Rule-based EMA / RSI / ATR zones
          </span>
        </div>

        <div className="stat-tile">
          <div className="stat-label">
            <span>Max Risk Guardrail</span>
            <ShieldCheck size={15} color="#f59e0b" />
          </div>
          <div className="stat-value mono">1% – 2%</div>
          <span style={{ fontSize: '0.78rem', color: '#94a3b8' }}>
            Never risk more per trade
          </span>
        </div>
      </div>

      {/* Dedicated Guide Shortcuts */}
      <div className="grid-2">
        <div className="card">
          <span className="pill sky" style={{ marginBottom: 8 }}>Page 1</span>
          <h3 className="card-title">How Real-Life Trading Works</h3>
          <p className="card-subtitle" style={{ marginBottom: 14 }}>
            Bank → SEBI Broker (Groww/Zerodha) → NSE/BSE → Demat Account. Includes interactive Limit/Stop-Loss guide and why binary apps like Olymp Trade are unsafe.
          </p>
          <button type="button" className="btn btn-sm btn-sky" onClick={() => onNavigate('how-trading-works')}>
            Open Guide Page <ArrowRight size={14} />
          </button>
        </div>

        <div className="card">
          <span className="pill emerald" style={{ marginBottom: 8 }}>Page 2</span>
          <h3 className="card-title">Steps Needed to Start Trading</h3>
          <p className="card-subtitle" style={{ marginBottom: 14 }}>
            Interactive 7-step launch checklist covering emergency reserves, KYC documents, broker verification, paper trading, and your first small delivery trade.
          </p>
          <button type="button" className="btn btn-sm btn-primary" onClick={() => onNavigate('steps-to-start')}>
            Open Steps Page <ArrowRight size={14} />
          </button>
        </div>
      </div>

      {/* Bot Highlights */}
      <div className="card">
        <div className="card-header">
          <div>
            <h3 className="card-title">
              <Bot size={18} color="#38bdf8" /> Current Technical Watchlist (Educational Signals)
            </h3>
            <p className="card-subtitle">
              Update live prices inside Strategy Bots to match your Groww/NSE app and recalculate entry/target/stop-loss zones.
            </p>
          </div>
          <button type="button" className="btn btn-sm" onClick={() => onNavigate('signals-bots')}>
            Explore All Bots <ArrowRight size={14} />
          </button>
        </div>

        <div className="grid-3">
          {buySignals.map((sig) => (
            <div key={sig.asset.symbol} className="stat-tile">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <strong>{sig.asset.symbol}</strong>
                <span className="pill emerald">{sig.bot.shortName}</span>
              </div>
              <div className="mono" style={{ fontSize: '1.15rem', fontWeight: 700 }}>
                {formatINR(sig.currentPrice, sig.currentPrice < 500 ? 2 : 0)}
              </div>
              <div style={{ fontSize: '0.8rem', color: '#cbd5e1' }}>
                Entry: <span className="mono">{formatINR(sig.entryZoneLow, 1)}–{formatINR(sig.entryZoneHigh, 1)}</span>
              </div>
              <div style={{ fontSize: '0.8rem', color: '#6ee7b7' }}>
                Target: <span className="mono">{formatINR(sig.targetPrice, 1)}</span> • SL:{' '}
                <span className="mono" style={{ color: '#fda4af' }}>{formatINR(sig.stopLossPrice, 1)}</span>
              </div>
              <div style={{ fontSize: '0.76rem', color: '#94a3b8' }}>
                R:R {sig.riskRewardRatio}:1 • {sig.expectedHoldWindow}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
