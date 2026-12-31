import React, { useMemo, useState } from 'react';
import {
  AlertCircle,
  Calculator,
  CheckCircle2,
  Coins,
  PieChart,
  ShieldCheck,
} from 'lucide-react';
import { MarketAsset, RiskProfile } from '../types';
import { buildCapitalAllocationPlan, formatINR } from '../engine/tradingEngine';

interface CapitalAllocatorPageProps {
  assets: MarketAsset[];
  livePrices: Record<string, number>;
}

const PRESET_AMOUNTS = [5000, 15000, 50000, 150000, 250000];

export const CapitalAllocatorPage: React.FC<CapitalAllocatorPageProps> = ({
  assets,
  livePrices,
}) => {
  const [budget, setBudget] = useState<number>(25000);
  const [profile, setProfile] = useState<RiskProfile>('balanced');
  const [customPicks, setCustomPicks] = useState<string[]>([
    'NIFTYBEES',
    'GOLDBEES',
    'MRF',
    'ITC',
    'SBIN',
  ]);

  const togglePick = (symbol: string) => {
    setCustomPicks((prev) =>
      prev.includes(symbol) ? prev.filter((s) => s !== symbol) : [...prev, symbol]
    );
  };

  const plan = useMemo(
    () => buildCapitalAllocationPlan(budget, profile, assets, livePrices, customPicks),
    [budget, profile, assets, livePrices, customPicks]
  );

  const mrfPrice = livePrices['MRF'] || 128500;
  const goldPrice = livePrices['GOLDBEES'] || 66.4;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
      <div className="card">
        <div className="card-header">
          <div>
            <span className="pill emerald" style={{ marginBottom: 8 }}>
              <Calculator size={14} /> Smart Capital Allocator
            </span>
            <h2 className="card-title" style={{ fontSize: '1.3rem' }}>
              Enter Your Investment Amount → See Exact Stock & Gold Quantities
            </h2>
            <p className="card-subtitle">
              Calculates exact whole shares, limit entry prices, protective stop-losses, and target zones tailored to your budget (including high-price stocks like MRF vs Gold ETFs).
            </p>
          </div>
        </div>

        <div className="grid-2">
          <div>
            <label className="label" htmlFor="invest-budget">
              1. Money You Want to Invest (₹)
            </label>
            <input
              id="invest-budget"
              type="number"
              min={100}
              step={500}
              className="input mono"
              style={{ fontSize: '1.1rem', fontWeight: 700 }}
              value={budget}
              onChange={(e) => setBudget(Math.max(0, Number(e.target.value)))}
            />
            <div className="chip-row" style={{ marginTop: 10 }}>
              {PRESET_AMOUNTS.map((amt) => (
                <button
                  key={amt}
                  type="button"
                  className={`chip ${budget === amt ? 'active' : ''}`}
                  onClick={() => setBudget(amt)}
                >
                  {formatINR(amt)}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="label">2. Allocation Style</label>
            <div className="chip-row" style={{ marginBottom: 10 }}>
              {(
                [
                  ['conservative', 'Conservative (Nifty + Gold Heavy)'],
                  ['balanced', 'Balanced (Core + Blue-Chip)'],
                  ['growth', 'Growth (Includes MRF if budget fits)'],
                  ['custom', 'Custom Picks (Choose Stocks/Gold)'],
                ] as const
              ).map(([id, label]) => (
                <button
                  key={id}
                  type="button"
                  className={`chip ${profile === id ? 'active' : ''}`}
                  onClick={() => setProfile(id)}
                >
                  {label}
                </button>
              ))}
            </div>

            <div style={{ fontSize: '0.8rem', color: '#94a3b8' }}>
              Note: 1 share of <strong>MRF</strong> costs ~<span className="mono">{formatINR(mrfPrice)}</span>, whereas 1 unit of <strong>GOLDBEES (Gold ETF)</strong> costs ~<span className="mono">{formatINR(goldPrice, 2)}</span>.
            </div>
          </div>
        </div>

        {profile === 'custom' && (
          <div style={{ marginTop: 16 }}>
            <label className="label">Select Stocks & ETFs to Include in Your Plan:</label>
            <div className="chip-row">
              {assets.map((a) => {
                const p = livePrices[a.symbol] || a.defaultPrice;
                const active = customPicks.includes(a.symbol);
                return (
                  <button
                    key={a.symbol}
                    type="button"
                    className={`chip ${active ? 'active' : ''}`}
                    onClick={() => togglePick(a.symbol)}
                  >
                    {a.symbol} ({formatINR(p, p < 500 ? 1 : 0)})
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {/* Allocation Summary KPIs */}
      <div className="grid-4">
        <div className="stat-tile">
          <span className="stat-label">Planned Budget</span>
          <strong className="stat-value mono">{formatINR(plan.totalBudget)}</strong>
        </div>
        <div className="stat-tile">
          <span className="stat-label">Allocated to Shares/ETFs</span>
          <strong className="stat-value mono" style={{ color: '#6ee7b7' }}>
            {formatINR(plan.totalInvested, 2)}
          </strong>
        </div>
        <div className="stat-tile">
          <span className="stat-label">Cash Buffer Kept Safe</span>
          <strong className="stat-value mono" style={{ color: '#7dd3fc' }}>
            {formatINR(plan.remainingCash, 2)}
          </strong>
        </div>
        <div className="stat-tile">
          <span className="stat-label">Total Risk if All SL Hit</span>
          <strong className="stat-value mono" style={{ color: '#fcd34d' }}>
            {formatINR(plan.totalMaxRisk, 0)}
          </strong>
        </div>
      </div>

      {/* Advisories */}
      {plan.advisories.length > 0 && (
        <div className="card" style={{ background: 'rgba(56, 189, 248, 0.06)', borderColor: 'rgba(56, 189, 248, 0.25)' }}>
          <h3 className="card-title" style={{ marginBottom: 8 }}>
            <AlertCircle size={18} color="#38bdf8" /> Smart Budget Advisories
          </h3>
          <ul style={{ margin: 0, paddingLeft: 18, color: '#cbd5e1', fontSize: '0.86rem', lineHeight: 1.6 }}>
            {plan.advisories.map((adv, idx) => (
              <li key={idx}>{adv}</li>
            ))}
          </ul>
        </div>
      )}

      {/* Detailed Breakdown Table */}
      <div className="card">
        <div className="card-header">
          <div>
            <h3 className="card-title">
              <PieChart size={18} color="#10b981" /> Recommended Order Breakdown (Whole Units)
            </h3>
            <p className="card-subtitle">
              Place Limit Orders near the suggested entry price on Groww/Zerodha and attach the Stop-Loss / Target via GTT.
            </p>
          </div>
          <span className="pill">
            <Coins size={14} /> Diversified across Equity & Gold
          </span>
        </div>

        <div className="table-wrap">
          <table className="table">
            <thead>
              <tr>
                <th>Asset</th>
                <th>Unit Price</th>
                <th>Qty to Buy</th>
                <th>Total Spend</th>
                <th>Entry Limit</th>
                <th>Stop-Loss</th>
                <th>Target Price</th>
                <th>Status / Guidance</th>
              </tr>
            </thead>
            <tbody>
              {plan.rows.map((row) => (
                <tr key={row.symbol}>
                  <td>
                    <strong>{row.symbol}</strong>
                    <div style={{ fontSize: '0.75rem', color: '#94a3b8' }}>{row.name}</div>
                  </td>
                  <td className="mono">{formatINR(row.unitPrice, row.unitPrice < 500 ? 2 : 0)}</td>
                  <td className="mono" style={{ fontWeight: 800, fontSize: '1rem' }}>
                    {row.shares}
                  </td>
                  <td className="mono" style={{ color: '#6ee7b7' }}>
                    {formatINR(row.actualSpent, 2)}
                  </td>
                  <td className="mono">{formatINR(row.entryLimitPrice, 2)}</td>
                  <td className="mono" style={{ color: '#fda4af' }}>
                    {formatINR(row.stopLossPrice, 2)}
                  </td>
                  <td className="mono" style={{ color: '#7dd3fc' }}>
                    {formatINR(row.targetPrice, 2)}
                  </td>
                  <td style={{ maxWidth: 260, fontSize: '0.8rem', color: '#cbd5e1' }}>
                    {row.status === 'allocated' ? (
                      <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5, color: '#6ee7b7' }}>
                        <CheckCircle2 size={14} /> Ready
                      </span>
                    ) : (
                      <span style={{ color: '#fcd34d' }}>Skipped (Budget)</span>
                    )}
                    <div style={{ marginTop: 3, color: '#94a3b8' }}>{row.reason}</div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div style={{ marginTop: 14, display: 'flex', alignItems: 'center', gap: 8, fontSize: '0.82rem', color: '#94a3b8' }}>
          <ShieldCheck size={16} color="#10b981" />
          <span>
            Tip: Never invest 100% on a single day if markets are volatile. Split large budgets across 2–3 weekly tranches (Staggered Buying).
          </span>
        </div>
      </div>
    </div>
  );
};
