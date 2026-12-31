import React, { useMemo, useState } from 'react';
import {
  Activity,
  AlertOctagon,
  Bot,
  Edit3,
  Play,
  RotateCcw,
  ShieldAlert,
  TrendingUp,
} from 'lucide-react';
import {
  BotDefinition,
  BotId,
  BotSignal,
  MarketAsset,
  PlatformContext,
} from '../types';
import {
  evaluateBotSignal,
  formatINR,
  getEffectiveCandles,
} from '../engine/tradingEngine';
import { PriceChart } from '../components/PriceChart';

interface SignalsBotsPageProps {
  assets: MarketAsset[];
  bots: BotDefinition[];
  livePrices: Record<string, number>;
  onUpdatePrice: (symbol: string, price: number) => void;
  onResetPrices: () => void;
  onPaperBuy: (signal: BotSignal, shares: number) => void;
}

export const SignalsBotsPage: React.FC<SignalsBotsPageProps> = ({
  assets,
  bots,
  livePrices,
  onUpdatePrice,
  onResetPrices,
  onPaperBuy,
}) => {
  const [selectedBotId, setSelectedBotId] = useState<BotId>('ema-momentum');
  const [platform, setPlatform] = useState<PlatformContext>('groww-delivery');
  const [selectedSymbol, setSelectedSymbol] = useState<string>('NIFTYBEES');
  const [priceDraft, setPriceDraft] = useState<string>('');
  const [paperQty, setPaperQty] = useState<number>(5);
  const [feedback, setFeedback] = useState<string>('');

  const activeBot = bots.find((b) => b.id === selectedBotId) || bots[0];

  const signals = useMemo(() => {
    return assets.map((asset) =>
      evaluateBotSignal(asset, activeBot, livePrices[asset.symbol], platform)
    );
  }, [assets, activeBot, livePrices, platform]);

  const focusedSignal =
    signals.find((s) => s.asset.symbol === selectedSymbol) || signals[0];

  const focusedCandles = useMemo(
    () => getEffectiveCandles(focusedSignal.asset, livePrices[focusedSignal.asset.symbol]),
    [focusedSignal.asset, livePrices]
  );

  const actionColor = (action: BotSignal['action']) => {
    if (action === 'ACCUMULATE / BUY ZONE') return 'emerald';
    if (action === 'TAKE-PROFIT / EXIT ZONE') return 'amber';
    if (action === 'AVOID / HIGH RISK') return 'rose';
    return 'sky';
  };

  const handleSavePrice = () => {
    const num = Number(priceDraft);
    if (!Number.isFinite(num) || num <= 0) return;
    onUpdatePrice(focusedSignal.asset.symbol, num);
    setPriceDraft('');
    setFeedback(`Updated ${focusedSignal.asset.symbol} reference price to ${formatINR(num, 2)} and recalculated bot indicators.`);
  };

  const handleSimulateBuy = () => {
    if (paperQty <= 0) return;
    onPaperBuy(focusedSignal, paperQty);
    setFeedback(
      `Simulated Paper Buy: ${paperQty} × ${focusedSignal.asset.symbol} at ${formatINR(focusedSignal.currentPrice, 2)} with SL ${formatINR(focusedSignal.stopLossPrice, 2)}.`
    );
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
      {/* Bot & Platform Selector */}
      <div className="card">
        <div className="card-header">
          <div>
            <span className="pill sky" style={{ marginBottom: 8 }}>
              <Bot size={14} /> Transparent Rule-Based Strategy Bots
            </span>
            <h2 className="card-title" style={{ fontSize: '1.25rem' }}>
              Buy/Sell Zones, Timing Windows & Technical Reasoning
            </h2>
            <p className="card-subtitle">
              Bots compute EMA(9/21), RSI(14), ATR(14), and 20-day Support/Resistance. They show <strong>probabilistic technical zones</strong> — never guaranteed profits.
            </p>
          </div>
          <button type="button" className="btn btn-sm" onClick={onResetPrices}>
            <RotateCcw size={14} /> Reset Default Prices
          </button>
        </div>

        <div className="grid-2">
          <div>
            <label className="label">1. Select Trading Strategy Bot</label>
            <div className="chip-row">
              {bots.map((b) => (
                <button
                  key={b.id}
                  type="button"
                  className={`chip ${selectedBotId === b.id ? 'active' : ''}`}
                  onClick={() => setSelectedBotId(b.id)}
                >
                  {b.shortName}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="label" htmlFor="platform-ctx">
              2. Execution Platform Context
            </label>
            <select
              id="platform-ctx"
              className="select"
              value={platform}
              onChange={(e) => setPlatform(e.target.value as PlatformContext)}
            >
              <option value="groww-delivery">Groww — Equity / ETF Delivery (Recommended)</option>
              <option value="zerodha-swing">Zerodha / Upstox — Swing Delivery + GTT</option>
              <option value="groww-intraday">Intraday Same-Day (High Risk Caution)</option>
              <option value="olymp-warning">Olymp Trade / Binary Fixed-Time (Blocked Warning)</option>
            </select>
          </div>
        </div>

        {/* Bot Rule Card */}
        <div
          style={{
            marginTop: 14,
            padding: 14,
            borderRadius: 12,
            background: '#0f172a',
            border: '1px solid rgba(148,163,184,0.16)',
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 10 }}>
            <div>
              <strong>{activeBot.name}</strong>{' '}
              <span className="pill" style={{ marginLeft: 6 }}>{activeBot.timeframe}</span>
            </div>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              <span className="pill emerald">Backtest Win-Rate: {activeBot.backtestWinRatePct}%</span>
              <span className="pill sky">Avg R:R {activeBot.avgRiskReward}</span>
              <span className="pill amber">Max Drawdown: -{activeBot.maxHistoricalDrawdownPct}%</span>
            </div>
          </div>
          <p style={{ margin: '8px 0', color: '#cbd5e1', fontSize: '0.86rem' }}>{activeBot.description}</p>
          <ul style={{ margin: 0, paddingLeft: 18, color: '#94a3b8', fontSize: '0.82rem', lineHeight: 1.55 }}>
            {activeBot.rules.map((r, i) => (
              <li key={i}>{r}</li>
            ))}
          </ul>
          <div style={{ marginTop: 8, fontSize: '0.8rem', color: '#fcd34d' }}>
            <strong>Caution:</strong> {activeBot.cautionNote}
          </div>
        </div>
      </div>

      {platform === 'olymp-warning' && (
        <div
          className="card"
          style={{
            background: 'rgba(244, 63, 94, 0.1)',
            borderColor: 'rgba(244, 63, 94, 0.45)',
          }}
        >
          <div style={{ display: 'flex', gap: 12, alignItems: 'flex-start' }}>
            <AlertOctagon size={24} color="#f43f5e" style={{ flexShrink: 0 }} />
            <div>
              <h3 style={{ margin: '0 0 6px', color: '#fecdd3' }}>
                Olymp Trade / Binary Fixed-Time Signals Disabled for Your Safety
              </h3>
              <p style={{ margin: 0, fontSize: '0.88rem', color: '#fecdd3', lineHeight: 1.5 }}>
                Short-expiry binary/fixed-time trades (1–5 minutes) are mathematically stacked against retail traders and are not SEBI-regulated investments in India. Switch to <strong>Groww / Zerodha Equity Delivery</strong> above to view transparent swing & core ETF signals.
              </p>
            </div>
          </div>
        </div>
      )}

      {feedback && (
        <div className="pill emerald" style={{ padding: '10px 14px', borderRadius: 12 }}>
          {feedback}
        </div>
      )}

      {/* Focused Asset Chart + Live Price Override */}
      <div className="grid-2">
        <div className="card">
          <div className="card-header">
            <div>
              <h3 className="card-title">
                <Activity size={18} color="#38bdf8" /> {focusedSignal.asset.symbol} — {focusedSignal.asset.name}
              </h3>
              <p className="card-subtitle">
                {focusedSignal.asset.sector} • Hold Window: {focusedSignal.expectedHoldWindow}
              </p>
            </div>
            <span className={`pill ${actionColor(focusedSignal.action)}`}>
              {focusedSignal.action}
            </span>
          </div>

          <PriceChart
            candles={focusedCandles}
            entryLow={focusedSignal.entryZoneLow}
            targetPrice={focusedSignal.targetPrice}
            stopLossPrice={focusedSignal.stopLossPrice}
            symbol={focusedSignal.asset.symbol}
          />

          {/* Live Price Editor */}
          <div
            style={{
              marginTop: 14,
              padding: 12,
              borderRadius: 12,
              background: '#0f172a',
              border: '1px solid rgba(148,163,184,0.16)',
              display: 'flex',
              alignItems: 'flex-end',
              gap: 10,
              flexWrap: 'wrap',
            }}
          >
            <div style={{ flex: 1, minWidth: 160 }}>
              <label className="label" htmlFor="live-price-input">
                <Edit3 size={12} /> Sync Live Price from Groww/NSE (₹)
              </label>
              <input
                id="live-price-input"
                type="number"
                className="input mono"
                placeholder={`Current: ${focusedSignal.currentPrice}`}
                value={priceDraft}
                onChange={(e) => setPriceDraft(e.target.value)}
              />
            </div>
            <button type="button" className="btn btn-sky" onClick={handleSavePrice}>
              Update Price
            </button>
          </div>
        </div>

        {/* Exact Levels & Paper Action */}
        <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <h3 className="card-title">
            <TrendingUp size={18} color="#10b981" /> Trade Plan & Indicators
          </h3>

          <div className="grid-2">
            <div className="stat-tile">
              <span className="stat-label">Buy / Entry Zone</span>
              <strong className="mono" style={{ fontSize: '1.02rem', color: '#7dd3fc' }}>
                {formatINR(focusedSignal.entryZoneLow, 1)} – {formatINR(focusedSignal.entryZoneHigh, 1)}
              </strong>
            </div>
            <div className="stat-tile">
              <span className="stat-label">Sell Target Zone</span>
              <strong className="mono" style={{ fontSize: '1.02rem', color: '#6ee7b7' }}>
                {formatINR(focusedSignal.targetPrice, 1)}
              </strong>
            </div>
            <div className="stat-tile">
              <span className="stat-label">Protective Stop-Loss</span>
              <strong className="mono" style={{ fontSize: '1.02rem', color: '#fda4af' }}>
                {formatINR(focusedSignal.stopLossPrice, 1)}
              </strong>
            </div>
            <div className="stat-tile">
              <span className="stat-label">Risk : Reward / RSI(14)</span>
              <strong className="mono" style={{ fontSize: '1.02rem' }}>
                1 : {focusedSignal.riskRewardRatio} • RSI {focusedSignal.rsi14}
              </strong>
            </div>
          </div>

          <div
            style={{
              padding: 12,
              borderRadius: 12,
              background: '#0f172a',
              border: '1px solid rgba(148,163,184,0.14)',
            }}
          >
            <strong style={{ fontSize: '0.85rem' }}>Why the Bot Shows This State:</strong>
            <ul style={{ margin: '6px 0 0', paddingLeft: 18, color: '#cbd5e1', fontSize: '0.83rem', lineHeight: 1.5 }}>
              {focusedSignal.reasons.map((r, idx) => (
                <li key={idx}>{r}</li>
              ))}
            </ul>
          </div>

          {platform !== 'olymp-warning' && (
            <div
              style={{
                display: 'flex',
                alignItems: 'flex-end',
                gap: 10,
                flexWrap: 'wrap',
                marginTop: 'auto',
              }}
            >
              <div style={{ width: 110 }}>
                <label className="label" htmlFor="paper-qty">
                  Paper Shares
                </label>
                <input
                  id="paper-qty"
                  type="number"
                  min={1}
                  className="input mono"
                  value={paperQty}
                  onChange={(e) => setPaperQty(Math.max(1, Number(e.target.value)))}
                />
              </div>
              <button
                type="button"
                className="btn btn-primary"
                style={{ flex: 1 }}
                onClick={handleSimulateBuy}
              >
                <Play size={15} /> Practice Buy in Paper Mode
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Full Market Signal Scanner Table */}
      <div className="card">
        <div className="card-header">
          <div>
            <h3 className="card-title">All Tracked Stocks & Gold/Index ETFs</h3>
            <p className="card-subtitle">
              Tap any row to inspect its chart, edit live market price, or simulate a paper trade.
            </p>
          </div>
          <span className="pill amber">
            <ShieldAlert size={14} /> Verify prices on Groww before placing real orders
          </span>
        </div>

        <div className="table-wrap">
          <table className="table">
            <thead>
              <tr>
                <th>Symbol</th>
                <th>Ref Price</th>
                <th>Bot Signal</th>
                <th>Buy Zone</th>
                <th>Sell Target</th>
                <th>Stop-Loss</th>
                <th>RSI(14)</th>
                <th>R:R</th>
              </tr>
            </thead>
            <tbody>
              {signals.map((sig) => (
                <tr
                  key={sig.asset.symbol}
                  onClick={() => setSelectedSymbol(sig.asset.symbol)}
                  style={{
                    cursor: 'pointer',
                    background:
                      sig.asset.symbol === focusedSignal.asset.symbol
                        ? 'rgba(56, 189, 248, 0.08)'
                        : undefined,
                  }}
                >
                  <td>
                    <strong>{sig.asset.symbol}</strong>
                    <div style={{ fontSize: '0.75rem', color: '#94a3b8' }}>{sig.asset.category}</div>
                  </td>
                  <td className="mono">{formatINR(sig.currentPrice, sig.currentPrice < 500 ? 2 : 0)}</td>
                  <td>
                    <span className={`pill ${actionColor(sig.action)}`}>{sig.action}</span>
                  </td>
                  <td className="mono">
                    {formatINR(sig.entryZoneLow, 0)}–{formatINR(sig.entryZoneHigh, 0)}
                  </td>
                  <td className="mono" style={{ color: '#6ee7b7' }}>
                    {formatINR(sig.targetPrice, 0)}
                  </td>
                  <td className="mono" style={{ color: '#fda4af' }}>
                    {formatINR(sig.stopLossPrice, 0)}
                  </td>
                  <td className="mono">{sig.rsi14}</td>
                  <td className="mono">1:{sig.riskRewardRatio}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
