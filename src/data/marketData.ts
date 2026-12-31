import { BotDefinition, Candle, MarketAsset } from '../types';

function generateCandles(
  symbolSeed: number,
  targetClose: number,
  volatilityPct: number,
  trendBias: number,
  days = 40
): Candle[] {
  const candles: Candle[] = [];
  // Deterministic pseudo-random helper so charts & indicators stay stable
  let state = symbolSeed * 9301 + 49297;
  const rand = () => {
    state = (state * 16807) % 2147483647;
    return (state - 1) / 2147483646;
  };

  // Work backward or build forward then scale so the final close matches targetClose
  const rawCloses: number[] = [100];
  for (let i = 1; i < days; i++) {
    const wave = Math.sin(i * 0.42 + symbolSeed) * volatilityPct * 0.55;
    const noise = (rand() - 0.5) * volatilityPct * 1.3;
    const drift = trendBias * volatilityPct * 0.25;
    const pctMove = (wave + noise + drift) / 100;
    rawCloses.push(Math.max(10, rawCloses[i - 1] * (1 + pctMove)));
  }

  const scale = targetClose / rawCloses[rawCloses.length - 1];
  const baseDate = new Date(2026, 11, 31);

  for (let i = 0; i < days; i++) {
    const d = new Date(baseDate);
    d.setDate(baseDate.getDate() - (days - 1 - i));
    const label = d.toLocaleDateString('en-IN', { day: '2-digit', month: 'short' });

    const close = Number((rawCloses[i] * scale).toFixed(2));
    const prevClose = i === 0 ? close * 0.995 : Number((rawCloses[i - 1] * scale).toFixed(2));
    const open = Number((prevClose * (1 + (rand() - 0.5) * 0.006)).toFixed(2));
    const spread = Math.max(close * (volatilityPct / 100) * 0.55, Math.abs(close - open) * 1.15);
    const high = Number((Math.max(open, close) + spread * (0.4 + rand() * 0.6)).toFixed(2));
    const low = Number(Math.max(1, Math.min(open, close) - spread * (0.4 + rand() * 0.6)).toFixed(2));
    const volume = Math.round(120000 + rand() * 450000);

    candles.push({ day: label, open, high, low, close, volume });
  }

  return candles;
}

export const INITIAL_ASSETS: MarketAsset[] = [
  {
    symbol: 'NIFTYBEES',
    name: 'Nippon India Nifty 50 BeES ETF',
    exchange: 'NSE',
    category: 'Index ETF',
    defaultPrice: 268.5,
    sector: 'Broad Market Index (Top 50 India)',
    volatilityPct: 1.05,
    trendBias: 0.45,
    lotSize: 1,
    minHoldingHint: '6 months – 5+ years (Core foundation)',
    note: 'Tracks India’s top 50 companies in a single low-cost ETF unit. Ideal starter asset on Groww/Zerodha.',
    candles: generateCandles(11, 268.5, 1.05, 0.45),
  },
  {
    symbol: 'GOLDBEES',
    name: 'Nippon India Gold BeES ETF',
    exchange: 'NSE',
    category: 'Gold / Commodity ETF',
    defaultPrice: 66.4,
    sector: 'Gold Bullion Hedge',
    volatilityPct: 0.95,
    trendBias: 0.55,
    lotSize: 1,
    minHoldingHint: '1 – 5+ years (Portfolio safety hedge)',
    note: 'Digital exchange-traded gold unit (~0.01g proxy). Protects portfolios when equity markets dip.',
    candles: generateCandles(23, 66.4, 0.95, 0.55),
  },
  {
    symbol: 'SILVERBEES',
    name: 'Nippon India Silver BeES ETF',
    exchange: 'NSE',
    category: 'Gold / Commodity ETF',
    defaultPrice: 92.8,
    sector: 'Precious & Industrial Metal',
    volatilityPct: 1.65,
    trendBias: 0.3,
    lotSize: 1,
    minHoldingHint: '3 – 24 months (Tactical commodity)',
    note: 'More volatile than Gold ETF; reacts to industrial demand and global precious-metal cycles.',
    candles: generateCandles(31, 92.8, 1.65, 0.3),
  },
  {
    symbol: 'MRF',
    name: 'MRF Limited',
    exchange: 'NSE',
    category: 'Auto & High Ticket',
    defaultPrice: 128500,
    sector: 'Tyres & Auto Ancillary',
    volatilityPct: 1.45,
    trendBias: 0.25,
    lotSize: 1,
    minHoldingHint: '1 – 3+ years (High ticket price per share)',
    note: 'India’s highest-priced single share (~₹1.28L per 1 share). Only allocate when total capital allows proper diversification.',
    candles: generateCandles(47, 128500, 1.45, 0.25),
  },
  {
    symbol: 'RELIANCE',
    name: 'Reliance Industries Ltd',
    exchange: 'NSE',
    category: 'Large Cap',
    defaultPrice: 1295,
    sector: 'Energy, Retail & Telecom',
    volatilityPct: 1.4,
    trendBias: 0.35,
    lotSize: 1,
    minHoldingHint: '3 months – 3+ years',
    note: 'Nifty heavy-weight blue-chip across Jio, Retail, and O2C.',
    candles: generateCandles(59, 1295, 1.4, 0.35),
  },
  {
    symbol: 'TCS',
    name: 'Tata Consultancy Services',
    exchange: 'NSE',
    category: 'Large Cap',
    defaultPrice: 4120,
    sector: 'IT Services',
    volatilityPct: 1.35,
    trendBias: 0.2,
    lotSize: 1,
    minHoldingHint: '3 months – 3+ years',
    note: 'Cash-rich IT bellwether with steady dividend history.',
    candles: generateCandles(67, 4120, 1.35, 0.2),
  },
  {
    symbol: 'HDFCBANK',
    name: 'HDFC Bank Ltd',
    exchange: 'NSE',
    category: 'Large Cap',
    defaultPrice: 1765,
    sector: 'Private Banking',
    volatilityPct: 1.3,
    trendBias: 0.4,
    lotSize: 1,
    minHoldingHint: '3 months – 3+ years',
    note: 'India’s largest private sector bank by market cap.',
    candles: generateCandles(73, 1765, 1.3, 0.4),
  },
  {
    symbol: 'INFY',
    name: 'Infosys Ltd',
    exchange: 'NSE',
    category: 'Large Cap',
    defaultPrice: 1885,
    sector: 'IT Services',
    volatilityPct: 1.5,
    trendBias: 0.3,
    lotSize: 1,
    minHoldingHint: '1 month – 2 years',
    note: 'Liquid IT leader suitable for swing and long-term delivery.',
    candles: generateCandles(83, 1885, 1.5, 0.3),
  },
  {
    symbol: 'ITC',
    name: 'ITC Limited',
    exchange: 'NSE',
    category: 'Large Cap',
    defaultPrice: 478,
    sector: 'FMCG & Consumer',
    volatilityPct: 1.15,
    trendBias: 0.35,
    lotSize: 1,
    minHoldingHint: '6 months – 5 years',
    note: 'Accessible unit price under ₹500 with defensive FMCG cashflows.',
    candles: generateCandles(97, 478, 1.15, 0.35),
  },
  {
    symbol: 'SBIN',
    name: 'State Bank of India',
    exchange: 'NSE',
    category: 'Large Cap',
    defaultPrice: 816,
    sector: 'PSU Banking',
    volatilityPct: 1.7,
    trendBias: 0.45,
    lotSize: 1,
    minHoldingHint: '2 weeks – 18 months',
    note: 'High liquidity PSU bank; responds clearly to trend & breakout setups.',
    candles: generateCandles(109, 816, 1.7, 0.45),
  },
  {
    symbol: 'TATAMOTORS',
    name: 'Tata Motors Ltd',
    exchange: 'NSE',
    category: 'Large Cap',
    defaultPrice: 792,
    sector: 'Automobiles & EV',
    volatilityPct: 1.95,
    trendBias: -0.15,
    lotSize: 1,
    minHoldingHint: '1 – 12 months',
    note: 'Higher volatility auto stock; always respect stop-loss discipline.',
    candles: generateCandles(127, 792, 1.95, -0.15),
  },
];

export const STRATEGY_BOTS: BotDefinition[] = [
  {
    id: 'ema-momentum',
    name: 'EMA 9/21 Trend-Follower Bot',
    shortName: 'EMA Momentum',
    strategyType: 'Trend Following',
    timeframe: 'Daily Swing (5–20 days)',
    idealFor: 'Groww / Zerodha Equity Delivery',
    description:
      'Follows medium-term trend direction by comparing the 9-day fast EMA against the 21-day slow EMA, entering only when momentum is not overheated.',
    rules: [
      'Accumulate when EMA(9) > EMA(21) and RSI(14) is between 45 and 66.',
      'Set Stop-Loss at max(Support - 0.5×ATR, Price - 2×ATR) to cut losers fast.',
      'Take-profit zone begins at +2× Risk (1:2 Risk-to-Reward minimum).',
    ],
    backtestWinRatePct: 54,
    avgRiskReward: '1 : 2.1',
    maxHistoricalDrawdownPct: 11.4,
    cautionNote:
      'Trend bots experience false signals (whipsaws) during sideways markets. Never risk more than 1–2% of total capital per trade.',
  },
  {
    id: 'rsi-reversion',
    name: 'RSI Mean-Reversion Value Bot',
    shortName: 'RSI Reversion',
    strategyType: 'Pullback / Oversold Bounce',
    timeframe: 'Swing (1–4 weeks)',
    idealFor: 'Large-Cap Stocks & Index ETFs',
    description:
      'Looks for quality blue-chip stocks or ETFs experiencing temporary pullbacks (RSI below 42) near support levels rather than chasing green candles.',
    rules: [
      'Accumulate when RSI(14) drops below 42 near 20-day Support.',
      'Exit / trim when RSI(14) climbs above 68 into Resistance.',
      'Hard Stop-Loss below recent swing low to avoid catching falling knives.',
    ],
    backtestWinRatePct: 59,
    avgRiskReward: '1 : 1.8',
    maxHistoricalDrawdownPct: 9.8,
    cautionNote:
      'Do not average down blindly if a stock breaks major support on bad earnings or news.',
  },
  {
    id: 'atr-breakout',
    name: 'ATR Volatility Breakout Bot',
    shortName: 'ATR Breakout',
    strategyType: 'Volatility & Range Breakout',
    timeframe: 'Short Swing (3–12 days)',
    idealFor: 'Active Equity Traders (Delivery / MTF-Free)',
    description:
      'Monitors tight consolidation ranges and Average True Range (ATR) expansion to catch clean breakouts above 20-day resistance with strict trailing stops.',
    rules: [
      'Trigger when price holds within 2.5% of 20-day high with rising volume.',
      'Stop-Loss fixed at 1.5× ATR below entry.',
      'Target set at 3.0× ATR above entry for asymmetric upside.',
    ],
    backtestWinRatePct: 47,
    avgRiskReward: '1 : 2.4',
    maxHistoricalDrawdownPct: 14.2,
    cautionNote:
      'Breakouts fail ~50% of the time; profitability relies strictly on cutting small losses quickly and letting winners run.',
  },
  {
    id: 'gold-hedge',
    name: 'Core Index & Gold Hedge Bot',
    shortName: 'Core + Gold Hedge',
    strategyType: 'Asset Allocation & Defensive Balance',
    timeframe: 'Positional (1–12+ months)',
    idealFor: 'Beginners & Steady Wealth Builders',
    description:
      'Combines broad market index ETFs (Nifty 50) with Gold/Silver ETFs and stable dividend leaders to reduce emotional stress and sharp drawdowns.',
    rules: [
      'Prioritizes Nifty 50 + Gold ETF core before volatile single stocks.',
      'Rebalances when Gold or Equity drifts >5% from target weight.',
      'Uses wider ATR-based trailing floors instead of panic selling.',
    ],
    backtestWinRatePct: 64,
    avgRiskReward: '1 : 1.9',
    maxHistoricalDrawdownPct: 6.5,
    cautionNote:
      'Designed for steady compounding and capital safety rather than overnight thrills.',
  },
];
