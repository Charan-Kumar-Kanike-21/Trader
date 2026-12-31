import React, { useState } from 'react';
import {
  BookMarked,
  Calculator,
  Plus,
  RotateCcw,
  Trash2,
  Wallet,
} from 'lucide-react';
import { JournalEntry, MarketAsset, PaperPosition } from '../types';
import { estimateDeliveryCharges, formatINR } from '../engine/tradingEngine';

interface PaperTradeToolsPageProps {
  assets: MarketAsset[];
  livePrices: Record<string, number>;
  paperCash: number;
  positions: PaperPosition[];
  journal: JournalEntry[];
  onClosePosition: (positionId: string) => void;
  onResetPaperAccount: () => void;
  onManualPaperBuy: (symbol: string, shares: number, stopLoss: number, target: number) => void;
  onAddJournal: (entry: Omit<JournalEntry, 'id'>) => void;
}

export const PaperTradeToolsPage: React.FC<PaperTradeToolsPageProps> = ({
  assets,
  livePrices,
  paperCash,
  positions,
  journal,
  onClosePosition,
  onResetPaperAccount,
  onManualPaperBuy,
  onAddJournal,
}) => {
  // Manual paper order
  const [buySymbol, setBuySymbol] = useState('GOLDBEES');
  const [buyQty, setBuyQty] = useState(20);

  // Position Sizer
  const [sizerCapital, setSizerCapital] = useState(50000);
  const [sizerRiskPct, setSizerRiskPct] = useState(1.5);
  const [sizerEntry, setSizerEntry] = useState(816);
  const [sizerSL, setSizerSL] = useState(785);

  // Brokerage estimator
  const [chargeValue, setChargeValue] = useState(25000);
  const [chargeIntraday, setChargeIntraday] = useState(false);

  // Journal form
  const [jSymbol, setJSymbol] = useState('NIFTYBEES');
  const [jSide, setJSide] = useState<'BUY' | 'SELL'>('BUY');
  const [jShares, setJShares] = useState(10);
  const [jPrice, setJPrice] = useState(268.5);
  const [jPnl, setJPnl] = useState(0);
  const [jEmotion, setJEmotion] = useState<JournalEntry['emotion']>('Calm / Plan Followed');
  const [jLesson, setJLesson] = useState('');

  const selectedAsset = assets.find((a) => a.symbol === buySymbol) || assets[0];
  const selectedPrice = livePrices[selectedAsset.symbol] || selectedAsset.defaultPrice;

  const riskBudget = (sizerCapital * sizerRiskPct) / 100;
  const riskPerShare = Math.max(0.01, sizerEntry - sizerSL);
  const maxSafeShares = sizerEntry > sizerSL ? Math.floor(riskBudget / riskPerShare) : 0;
  const requiredCost = maxSafeShares * sizerEntry;

  const charges = estimateDeliveryCharges(chargeValue, chargeIntraday);

  const totalOpenValue = positions.reduce(
    (sum, p) => sum + p.shares * (livePrices[p.symbol] || p.buyPrice),
    0
  );
  const totalUnrealized = positions.reduce((sum, p) => {
    const curr = livePrices[p.symbol] || p.buyPrice;
    return sum + (curr - p.buyPrice) * p.shares;
  }, 0);

  const handlePlacePaperBuy = () => {
    if (buyQty <= 0) return;
    onManualPaperBuy(
      selectedAsset.symbol,
      buyQty,
      Number((selectedPrice * 0.95).toFixed(2)),
      Number((selectedPrice * 1.1).toFixed(2))
    );
  };

  const handleJournalSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!jLesson.trim()) return;
    onAddJournal({
      date: new Date().toLocaleDateString('en-IN'),
      symbol: jSymbol,
      side: jSide,
      shares: jShares,
      price: jPrice,
      pnl: jPnl,
      emotion: jEmotion,
      lesson: jLesson.trim(),
    });
    setJLesson('');
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
      {/* Virtual Paper Trading Account */}
      <div className="card">
        <div className="card-header">
          <div>
            <span className="pill emerald" style={{ marginBottom: 8 }}>
              <Wallet size={14} /> Zero-Risk Paper Trading Simulator
            </span>
            <h2 className="card-title" style={{ fontSize: '1.25rem' }}>
              Practice with Virtual ₹1,00,000 Before Using Real Money
            </h2>
            <p className="card-subtitle">
              Test entries, exits, and stop-losses safely. Prices sync with the editable live prices in Strategy Bots.
            </p>
          </div>
          <button type="button" className="btn btn-sm" onClick={onResetPaperAccount}>
            <RotateCcw size={14} /> Reset ₹1,00,000
          </button>
        </div>

        <div className="grid-3" style={{ marginBottom: 16 }}>
          <div className="stat-tile">
            <span className="stat-label">Available Virtual Cash</span>
            <strong className="stat-value mono">{formatINR(paperCash, 2)}</strong>
          </div>
          <div className="stat-tile">
            <span className="stat-label">Open Holdings Value</span>
            <strong className="stat-value mono">{formatINR(totalOpenValue, 2)}</strong>
          </div>
          <div className="stat-tile">
            <span className="stat-label">Unrealized P&L</span>
            <strong
              className="stat-value mono"
              style={{ color: totalUnrealized >= 0 ? '#6ee7b7' : '#fda4af' }}
            >
              {totalUnrealized >= 0 ? '+' : ''}
              {formatINR(totalUnrealized, 2)}
            </strong>
          </div>
        </div>

        {/* Quick Paper Buy */}
        <div
          style={{
            display: 'flex',
            gap: 10,
            flexWrap: 'wrap',
            alignItems: 'flex-end',
            padding: 14,
            borderRadius: 12,
            background: '#0f172a',
            border: '1px solid rgba(148,163,184,0.16)',
            marginBottom: 16,
          }}
        >
          <div style={{ flex: 1, minWidth: 160 }}>
            <label className="label" htmlFor="paper-sym">Asset</label>
            <select
              id="paper-sym"
              className="select"
              value={buySymbol}
              onChange={(e) => setBuySymbol(e.target.value)}
            >
              {assets.map((a) => (
                <option key={a.symbol} value={a.symbol}>
                  {a.symbol} ({formatINR(livePrices[a.symbol] || a.defaultPrice)})
                </option>
              ))}
            </select>
          </div>
          <div style={{ width: 120 }}>
            <label className="label" htmlFor="paper-qty-manual">Quantity</label>
            <input
              id="paper-qty-manual"
              type="number"
              min={1}
              className="input mono"
              value={buyQty}
              onChange={(e) => setBuyQty(Math.max(1, Number(e.target.value)))}
            />
          </div>
          <button
            type="button"
            className="btn btn-primary"
            onClick={handlePlacePaperBuy}
            disabled={buyQty * selectedPrice > paperCash}
          >
            <Plus size={15} /> Paper Buy ({formatINR(buyQty * selectedPrice)})
          </button>
        </div>

        {positions.length === 0 ? (
          <div style={{ color: '#94a3b8', fontSize: '0.88rem' }}>
            No open paper positions yet. Place a virtual buy above or directly from the Strategy Bots page.
          </div>
        ) : (
          <div className="table-wrap">
            <table className="table">
              <thead>
                <tr>
                  <th>Symbol</th>
                  <th>Qty</th>
                  <th>Buy Price</th>
                  <th>Current</th>
                  <th>SL / Target</th>
                  <th>P&L</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {positions.map((pos) => {
                  const curr = livePrices[pos.symbol] || pos.buyPrice;
                  const pnl = (curr - pos.buyPrice) * pos.shares;
                  return (
                    <tr key={pos.id}>
                      <td>
                        <strong>{pos.symbol}</strong>
                        <div style={{ fontSize: '0.74rem', color: '#94a3b8' }}>{pos.openedAt}</div>
                      </td>
                      <td className="mono">{pos.shares}</td>
                      <td className="mono">{formatINR(pos.buyPrice, 2)}</td>
                      <td className="mono">{formatINR(curr, 2)}</td>
                      <td className="mono" style={{ fontSize: '0.8rem' }}>
                        <span style={{ color: '#fda4af' }}>{formatINR(pos.stopLoss, 1)}</span> /{' '}
                        <span style={{ color: '#6ee7b7' }}>{formatINR(pos.targetPrice, 1)}</span>
                      </td>
                      <td className="mono" style={{ color: pnl >= 0 ? '#6ee7b7' : '#fda4af' }}>
                        {pnl >= 0 ? '+' : ''}
                        {formatINR(pnl, 2)}
                      </td>
                      <td>
                        <button
                          type="button"
                          className="btn btn-sm btn-danger"
                          onClick={() => onClosePosition(pos.id)}
                        >
                          <Trash2 size={13} /> Paper Sell
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Extra Efficiency Tools: Position Sizer & Brokerage Estimator */}
      <div className="grid-2">
        <div className="card">
          <h3 className="card-title" style={{ marginBottom: 8 }}>
            <Calculator size={18} color="#38bdf8" /> Position Size & Stop-Loss Calculator
          </h3>
          <p className="card-subtitle" style={{ marginBottom: 12 }}>
            Know the exact maximum shares to buy so hitting your stop-loss never hurts your account.
          </p>

          <div className="grid-2">
            <div>
              <label className="label">Total Capital (₹)</label>
              <input
                type="number"
                className="input mono"
                value={sizerCapital}
                onChange={(e) => setSizerCapital(Math.max(0, Number(e.target.value)))}
              />
            </div>
            <div>
              <label className="label">Risk % Per Trade</label>
              <input
                type="number"
                step={0.5}
                className="input mono"
                value={sizerRiskPct}
                onChange={(e) => setSizerRiskPct(Math.max(0.25, Number(e.target.value)))}
              />
            </div>
            <div>
              <label className="label">Entry Price (₹)</label>
              <input
                type="number"
                className="input mono"
                value={sizerEntry}
                onChange={(e) => setSizerEntry(Math.max(1, Number(e.target.value)))}
              />
            </div>
            <div>
              <label className="label">Stop-Loss Price (₹)</label>
              <input
                type="number"
                className="input mono"
                value={sizerSL}
                onChange={(e) => setSizerSL(Math.max(0, Number(e.target.value)))}
              />
            </div>
          </div>

          <div className="stat-tile" style={{ marginTop: 12 }}>
            <div className="stat-label">
              <span>Safe Quantity to Buy</span>
              <span className="mono">Max Risk: {formatINR(riskBudget)}</span>
            </div>
            <div className="stat-value mono" style={{ color: '#6ee7b7' }}>
              {maxSafeShares} shares
            </div>
            <span style={{ fontSize: '0.8rem', color: '#94a3b8' }}>
              Capital needed: {formatINR(requiredCost)} • Risk/share: {formatINR(riskPerShare, 2)}
            </span>
          </div>
        </div>

        <div className="card">
          <h3 className="card-title" style={{ marginBottom: 8 }}>
            <Calculator size={18} color="#f59e0b" /> Brokerage, STT & Breakeven Estimator
          </h3>
          <p className="card-subtitle" style={{ marginBottom: 12 }}>
            See why frequent tiny trades get eaten by STT, GST, and brokerage fees.
          </p>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            <div>
              <label className="label">Total Buy + Sell Order Value (₹)</label>
              <input
                type="number"
                className="input mono"
                value={chargeValue}
                onChange={(e) => setChargeValue(Math.max(0, Number(e.target.value)))}
              />
            </div>

            <div className="chip-row">
              <button
                type="button"
                className={`chip ${!chargeIntraday ? 'active' : ''}`}
                onClick={() => setChargeIntraday(false)}
              >
                Equity Delivery (CNC)
              </button>
              <button
                type="button"
                className={`chip ${chargeIntraday ? 'active' : ''}`}
                onClick={() => setChargeIntraday(true)}
              >
                Intraday (MIS)
              </button>
            </div>

            <div className="stat-tile">
              <div className="stat-label">
                <span>Estimated Total Round-Trip Fees</span>
                <span className="mono">Breakeven: +{charges.breakevenPct}%</span>
              </div>
              <div className="stat-value mono" style={{ color: '#fcd34d' }}>
                {formatINR(charges.totalCharges, 2)}
              </div>
              <span style={{ fontSize: '0.78rem', color: '#94a3b8' }}>
                Brokerage: {formatINR(charges.brokerage, 2)} • STT: {formatINR(charges.stt, 2)} • Stamp/Exchange/GST:{' '}
                {formatINR(charges.stampDuty + charges.exchangeAndSebi + charges.gst, 2)}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Trade Journal */}
      <div className="card">
        <h3 className="card-title" style={{ marginBottom: 8 }}>
          <BookMarked size={18} color="#a855f7" /> Trader Discipline Journal
        </h3>
        <p className="card-subtitle" style={{ marginBottom: 12 }}>
          Consistent traders record both numbers and emotions to eliminate impulsive mistakes.
        </p>

        <form onSubmit={handleJournalSubmit} className="grid-4" style={{ marginBottom: 14, alignItems: 'end' }}>
          <div>
            <label className="label">Symbol</label>
            <input className="input" value={jSymbol} onChange={(e) => setJSymbol(e.target.value.toUpperCase())} />
          </div>
          <div>
            <label className="label">Side / Shares / Price</label>
            <div style={{ display: 'flex', gap: 6 }}>
              <select className="select" value={jSide} onChange={(e) => setJSide(e.target.value as 'BUY' | 'SELL')}>
                <option value="BUY">BUY</option>
                <option value="SELL">SELL</option>
              </select>
              <input
                type="number"
                className="input mono"
                value={jShares}
                onChange={(e) => setJShares(Math.max(1, Number(e.target.value)))}
              />
              <input
                type="number"
                className="input mono"
                value={jPrice}
                onChange={(e) => setJPrice(Math.max(0, Number(e.target.value)))}
              />
            </div>
          </div>
          <div>
            <label className="label">Emotion & Realized P&L (₹)</label>
            <div style={{ display: 'flex', gap: 6 }}>
              <select
                className="select"
                value={jEmotion}
                onChange={(e) => setJEmotion(e.target.value as JournalEntry['emotion'])}
              >
                <option value="Calm / Plan Followed">Calm / Plan Followed</option>
                <option value="FOMO">FOMO</option>
                <option value="Fear / Panic">Fear / Panic</option>
                <option value="Overconfident">Overconfident</option>
              </select>
              <input
                type="number"
                className="input mono"
                value={jPnl}
                onChange={(e) => setJPnl(Number(e.target.value))}
                placeholder="P&L"
              />
            </div>
          </div>
          <div>
            <label className="label">Lesson / Reason</label>
            <div style={{ display: 'flex', gap: 6 }}>
              <input
                className="input"
                placeholder="Followed limit + SL..."
                value={jLesson}
                onChange={(e) => setJLesson(e.target.value)}
              />
              <button type="submit" className="btn btn-primary">
                Save
              </button>
            </div>
          </div>
        </form>

        {journal.length > 0 && (
          <div className="table-wrap">
            <table className="table">
              <thead>
                <tr>
                  <th>Date</th>
                  <th>Trade</th>
                  <th>Emotion</th>
                  <th>P&L</th>
                  <th>Lesson</th>
                </tr>
              </thead>
              <tbody>
                {journal.map((entry) => (
                  <tr key={entry.id}>
                    <td className="mono">{entry.date}</td>
                    <td>
                      <strong>{entry.side}</strong> {entry.shares} × {entry.symbol} @ {formatINR(entry.price, 2)}
                    </td>
                    <td>
                      <span className="pill">{entry.emotion}</span>
                    </td>
                    <td className="mono" style={{ color: entry.pnl >= 0 ? '#6ee7b7' : '#fda4af' }}>
                      {entry.pnl >= 0 ? '+' : ''}
                      {formatINR(entry.pnl)}
                    </td>
                    <td style={{ color: '#cbd5e1' }}>{entry.lesson}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};
