import React, { useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  Building2,
  CheckCircle2,
  Info,
  ShieldAlert,
  ShieldCheck,
  SlidersHorizontal,
} from 'lucide-react';
import { PageId } from '../types';
import { formatINR } from '../engine/tradingEngine';

interface HowTradingWorksPageProps {
  onNavigate: (page: PageId) => void;
}

export const HowTradingWorksPage: React.FC<HowTradingWorksPageProps> = ({ onNavigate }) => {
  const [selectedOrderType, setSelectedOrderType] = useState<'market' | 'limit' | 'stoploss' | 'gtt'>('limit');
  const [demoCapital, setDemoCapital] = useState<number>(20000);
  const [riskPct, setRiskPct] = useState<number>(1.5);

  const maxLossAllowed = Math.round((demoCapital * riskPct) / 100);

  const orderDocs = {
    market: {
      title: 'Market Order — Instant Buy/Sell at Best Available Price',
      when: 'Only for very liquid stocks/ETFs during market hours (9:15 AM – 3:30 PM IST).',
      warning: 'Can suffer "slippage" (paying slightly more) during fast price spikes.',
      example: 'You tap Buy Market on NIFTYBEES -> fills immediately near ₹268.50.',
    },
    limit: {
      title: 'Limit Order — You Choose the Exact Maximum Price',
      when: 'Recommended for almost all real-money buys and sells.',
      warning: 'Order only executes if the market reaches your chosen price or better.',
      example: 'Stock is at ₹1,295 -> you set Limit Buy at ₹1,280. You never overpay.',
    },
    stoploss: {
      title: 'Stop-Loss (SL) Order — Automatic Loss Limiter',
      when: 'Set immediately after buying any swing or intraday position.',
      warning: 'Without a stop-loss, one bad crash can wipe out months of small gains.',
      example: 'Bought SBIN at ₹816 -> place SL at ₹785 so your maximum loss is capped at ₹31/share.',
    },
    gtt: {
      title: 'GTT (Good Till Triggered) — Multi-Month Target & Stop-Loss',
      when: 'Best for delivery traders on Groww/Zerodha who hold for weeks or months.',
      warning: 'Check your broker’s GTT validity (usually 1 year) and eDIS/TPIN sell authorization.',
      example: 'Set Target Sell at ₹920 and Stop-Loss at ₹775 automatically in the background.',
    },
  };

  const activeOrder = orderDocs[selectedOrderType];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
      <div className="card">
        <div className="card-header">
          <div>
            <span className="pill sky" style={{ marginBottom: 8 }}>
              <BookOpen size={14} /> Dedicated Page 1 • Real-Life Trading Guide
            </span>
            <h2 className="card-title" style={{ fontSize: '1.3rem' }}>
              How Real-Money Stock Trading Actually Works
            </h2>
            <p className="card-subtitle">
              Before investing a single rupee, understand where your money goes, how orders execute, how brokers earn fees, and why protecting downside beats chasing "max profit".
            </p>
          </div>
          <button type="button" className="btn btn-primary" onClick={() => onNavigate('steps-to-start')}>
            Next: Steps to Start <ArrowRight size={16} />
          </button>
        </div>

        <div className="grid-4" style={{ marginTop: 12 }}>
          <div className="stat-tile">
            <span className="stat-label">1. Your Bank Account</span>
            <strong style={{ fontSize: '0.96rem' }}>UPI / NetBanking</strong>
            <span style={{ fontSize: '0.8rem', color: '#94a3b8' }}>
              You transfer funds from your bank to your SEBI-registered broker wallet.
            </span>
          </div>
          <div className="stat-tile">
            <span className="stat-label">2. Broker App</span>
            <strong style={{ fontSize: '0.96rem' }}>Groww / Zerodha / Angel</strong>
            <span style={{ fontSize: '0.8rem', color: '#94a3b8' }}>
              Routes your Buy/Sell order to NSE or BSE and charges small brokerage + govt taxes.
            </span>
          </div>
          <div className="stat-tile">
            <span className="stat-label">3. Stock Exchange</span>
            <strong style={{ fontSize: '0.96rem' }}>NSE / BSE Matching</strong>
            <span style={{ fontSize: '0.8rem', color: '#94a3b8' }}>
              Matches your Buy order with another real person/institution willing to Sell at that price.
            </span>
          </div>
          <div className="stat-tile">
            <span className="stat-label">4. Demat Account</span>
            <strong style={{ fontSize: '0.96rem' }}>CDSL / NSDL Vault</strong>
            <span style={{ fontSize: '0.8rem', color: '#94a3b8' }}>
              Real delivery shares are stored safely in your own Demat account (T+1 settlement).
            </span>
          </div>
        </div>
      </div>

      {/* Platform Safety Comparison */}
      <div className="card">
        <div className="card-header">
          <div>
            <h3 className="card-title">
              <Building2 size={18} color="#38bdf8" /> Platform Reality Check: Groww vs Olymp Trade
            </h3>
            <p className="card-subtitle">
              Not all "trading apps" work the same way. Understanding regulation protects your savings.
            </p>
          </div>
        </div>

        <div className="grid-2">
          <div
            style={{
              padding: 16,
              borderRadius: 14,
              background: 'rgba(16, 185, 129, 0.08)',
              border: '1px solid rgba(16, 185, 129, 0.3)',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
              <ShieldCheck size={20} color="#10b981" />
              <strong>SEBI-Registered Brokers (Groww, Zerodha, Upstox, Dhan)</strong>
            </div>
            <ul style={{ margin: 0, paddingLeft: 18, color: '#cbd5e1', fontSize: '0.87rem', lineHeight: 1.65 }}>
              <li>Regulated by <strong>SEBI</strong>; shares sit in your personal CDSL/NSDL Demat account.</li>
              <li><strong>Delivery Equity & ETFs:</strong> You own real assets (e.g., Nifty BeES, Gold BeES, ITC, MRF) with zero forced expiry.</li>
              <li><strong>Clear Costs:</strong> Transparent STT, exchange fee, GST, and brokerage.</li>
              <li><strong>Caution inside these apps:</strong> Avoid F&O (Futures & Options) and margin leverage as a beginner — SEBI studies show ~90%+ retail F&O traders lose money.</li>
            </ul>
          </div>

          <div
            style={{
              padding: 16,
              borderRadius: 14,
              background: 'rgba(244, 63, 94, 0.08)',
              border: '1px solid rgba(244, 63, 94, 0.35)',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
              <ShieldAlert size={20} color="#f43f5e" />
              <strong>Binary / Fixed-Time Platforms (e.g., Olymp Trade)</strong>
            </div>
            <ul style={{ margin: 0, paddingLeft: 18, color: '#fecdd3', fontSize: '0.87rem', lineHeight: 1.65 }}>
              <li><strong>Not SEBI-regulated</strong> in India; RBI also warns retail users against unauthorized forex/CFD/binary platforms.</li>
              <li><strong>Fixed-Time Trades (1-min / 5-min up/down):</strong> Behave like short-term betting with negative mathematical expectancy (~80% payout vs 100% loss).</li>
              <li>You do <strong>not</strong> own real company shares or gold in a Demat account.</li>
              <li><strong>Trader App Policy:</strong> Our bots refuse to generate 1-minute binary/Olymp Trade signals because they systematically drain user capital.</li>
            </ul>
          </div>
        </div>
      </div>

      {/* Interactive Order Types & Risk Rule */}
      <div className="grid-2">
        <div className="card">
          <h3 className="card-title" style={{ marginBottom: 10 }}>
            <SlidersHorizontal size={18} color="#a855f7" /> Real-Life Order Types Explained
          </h3>
          <div className="chip-row" style={{ marginBottom: 14 }}>
            {(
              [
                ['limit', 'Limit Order (Best)'],
                ['stoploss', 'Stop-Loss (Safety)'],
                ['gtt', 'GTT (Auto Target)'],
                ['market', 'Market Order'],
              ] as const
            ).map(([key, label]) => (
              <button
                key={key}
                type="button"
                className={`chip ${selectedOrderType === key ? 'active' : ''}`}
                onClick={() => setSelectedOrderType(key)}
              >
                {label}
              </button>
            ))}
          </div>

          <div
            style={{
              padding: 14,
              borderRadius: 12,
              background: '#0f172a',
              border: '1px solid rgba(148,163,184,0.16)',
              display: 'flex',
              flexDirection: 'column',
              gap: 8,
              fontSize: '0.88rem',
            }}
          >
            <strong style={{ color: '#7dd3fc' }}>{activeOrder.title}</strong>
            <div>
              <span style={{ color: '#94a3b8' }}>When to use: </span>
              {activeOrder.when}
            </div>
            <div>
              <span style={{ color: '#fcd34d' }}>Watch out: </span>
              {activeOrder.warning}
            </div>
            <div style={{ color: '#6ee7b7' }}>
              <strong>Real Example: </strong>
              {activeOrder.example}
            </div>
          </div>
        </div>

        <div className="card">
          <h3 className="card-title" style={{ marginBottom: 6 }}>
            <Info size={18} color="#10b981" /> The Golden 1%–2% Survival Rule
          </h3>
          <p className="card-subtitle" style={{ marginBottom: 14 }}>
            Professionals survive losing streaks because they limit how much any single trade can lose. Test it below:
          </p>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            <div>
              <label className="label" htmlFor="demo-cap">
                Your Total Trading Capital (₹)
              </label>
              <input
                id="demo-cap"
                type="number"
                className="input mono"
                min={1000}
                step={1000}
                value={demoCapital}
                onChange={(e) => setDemoCapital(Math.max(0, Number(e.target.value)))}
              />
            </div>

            <div>
              <label className="label" htmlFor="risk-pct">
                Max Risk Per Single Trade: <span className="mono">{riskPct}%</span>
              </label>
              <input
                id="risk-pct"
                type="range"
                min={0.5}
                max={5}
                step={0.5}
                value={riskPct}
                onChange={(e) => setRiskPct(Number(e.target.value))}
                style={{ width: '100%' }}
              />
            </div>

            <div className="stat-tile">
              <div className="stat-label">Max Loss Allowed on 1 Trade</div>
              <div className="stat-value mono" style={{ color: riskPct > 2.5 ? '#fda4af' : '#6ee7b7' }}>
                {formatINR(maxLossAllowed)}
              </div>
              <span style={{ fontSize: '0.8rem', color: '#94a3b8' }}>
                {riskPct > 2.5
                  ? 'Warning: Risking >2.5% per trade means 10 bad trades can cut your account by over 25%.'
                  : 'Healthy: Even 8 losing trades in a row leaves ~88%+ of your capital intact.'}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Profit & Loss Math Reality */}
      <div className="card">
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12 }}>
          <div>
            <h3 className="card-title">
              <CheckCircle2 size={18} color="#10b981" /> Two Real Ways People Earn in Stock Markets
            </h3>
            <p className="card-subtitle">
              1) <strong>Capital Appreciation:</strong> Buying quality ETFs/stocks at sensible support zones and selling higher over weeks/months/years. <br />
              2) <strong>Dividends & Rebalancing:</strong> Earning cash dividends plus rebalancing between Stocks and Gold when one rises sharply.
            </p>
          </div>
          <button type="button" className="btn btn-sky" onClick={() => onNavigate('steps-to-start')}>
            Go to Page 2: Steps to Start <ArrowRight size={16} />
          </button>
        </div>
      </div>
    </div>
  );
};
