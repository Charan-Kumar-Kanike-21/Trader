export type PageId =
  | 'dashboard'
  | 'how-trading-works'
  | 'steps-to-start'
  | 'signals-bots'
  | 'allocator'
  | 'paper-tools';

export type AssetCategory = 'Large Cap' | 'Index ETF' | 'Gold / Commodity ETF' | 'Auto & High Ticket';

export type PlatformContext = 'groww-delivery' | 'groww-intraday' | 'zerodha-swing' | 'olymp-warning';

export type BotId = 'ema-momentum' | 'rsi-reversion' | 'atr-breakout' | 'gold-hedge';

export type SignalAction = 'ACCUMULATE / BUY ZONE' | 'HOLD / WATCH' | 'TAKE-PROFIT / EXIT ZONE' | 'AVOID / HIGH RISK';

export interface Candle {
  day: string;
  open: number;
  high: number;
  low: number;
  close: number;
  volume: number;
}

export interface MarketAsset {
  symbol: string;
  name: string;
  exchange: 'NSE';
  category: AssetCategory;
  defaultPrice: number;
  sector: string;
  volatilityPct: number;
  trendBias: number; // -1 to +1 historical slope
  lotSize: number;
  minHoldingHint: string;
  note: string;
  candles: Candle[];
}

export interface BotDefinition {
  id: BotId;
  name: string;
  shortName: string;
  strategyType: string;
  timeframe: string;
  idealFor: string;
  description: string;
  rules: string[];
  backtestWinRatePct: number;
  avgRiskReward: string;
  maxHistoricalDrawdownPct: number;
  cautionNote: string;
}

export interface BotSignal {
  asset: MarketAsset;
  currentPrice: number;
  bot: BotDefinition;
  action: SignalAction;
  confidenceScore: number; // 0-100
  entryZoneLow: number;
  entryZoneHigh: number;
  targetPrice: number;
  stopLossPrice: number;
  riskRewardRatio: number;
  expectedHoldWindow: string;
  ema9: number;
  ema21: number;
  rsi14: number;
  atr14: number;
  support: number;
  resistance: number;
  reasons: string[];
}

export type RiskProfile = 'conservative' | 'balanced' | 'growth' | 'custom';

export interface AllocationRow {
  symbol: string;
  name: string;
  category: AssetCategory;
  unitPrice: number;
  targetWeightPct: number;
  allocatedAmount: number;
  shares: number;
  actualSpent: number;
  entryLimitPrice: number;
  stopLossPrice: number;
  targetPrice: number;
  maxRiskAmount: number;
  status: 'allocated' | 'skipped-budget';
  reason: string;
}

export interface AllocationPlan {
  totalBudget: number;
  totalInvested: number;
  remainingCash: number;
  totalMaxRisk: number;
  profile: RiskProfile;
  rows: AllocationRow[];
  advisories: string[];
}

export interface PaperPosition {
  id: string;
  symbol: string;
  name: string;
  shares: number;
  buyPrice: number;
  stopLoss: number;
  targetPrice: number;
  botId: BotId | 'manual';
  openedAt: string;
  platform: string;
}

export interface JournalEntry {
  id: string;
  date: string;
  symbol: string;
  side: 'BUY' | 'SELL';
  shares: number;
  price: number;
  pnl: number;
  emotion: 'Calm / Plan Followed' | 'FOMO' | 'Fear / Panic' | 'Overconfident';
  lesson: string;
}
