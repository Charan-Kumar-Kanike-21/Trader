import {
  AllocationPlan,
  AllocationRow,
  BotDefinition,
  BotSignal,
  Candle,
  MarketAsset,
  PlatformContext,
  RiskProfile,
  SignalAction,
} from '../types';

export function formatINR(value: number, decimals = 0): string {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  }).format(value);
}

export function roundPrice(value: number): number {
  if (value >= 10000) return Math.round(value / 5) * 5;
  if (value >= 500) return Number(value.toFixed(1));
  return Number(value.toFixed(2));
}

export function getEffectiveCandles(asset: MarketAsset, livePriceOverride?: number): Candle[] {
  if (!livePriceOverride || livePriceOverride <= 0 || livePriceOverride === asset.defaultPrice) {
    return asset.candles;
  }
  const ratio = livePriceOverride / asset.defaultPrice;
  return asset.candles.map((c, idx) => {
    if (idx === asset.candles.length - 1) {
      const scaledOpen = Number((c.open * ratio).toFixed(2));
      const close = Number(livePriceOverride.toFixed(2));
      const high = Number(Math.max(c.high * ratio, close, scaledOpen).toFixed(2));
      const low = Number(Math.min(c.low * ratio, close, scaledOpen).toFixed(2));
      return { ...c, open: scaledOpen, high, low, close };
    }
    return {
      ...c,
      open: Number((c.open * ratio).toFixed(2)),
      high: Number((c.high * ratio).toFixed(2)),
      low: Number((c.low * ratio).toFixed(2)),
      close: Number((c.close * ratio).toFixed(2)),
    };
  });
}

export function computeEMA(values: number[], period: number): number[] {
  if (values.length === 0) return [];
  const k = 2 / (period + 1);
  const result: number[] = [values[0]];
  for (let i = 1; i < values.length; i++) {
    result.push(values[i] * k + result[i - 1] * (1 - k));
  }
  return result;
}

export function computeRSI(closes: number[], period = 14): number {
  if (closes.length <= period) return 50;
  let gains = 0;
  let losses = 0;
  for (let i = closes.length - period; i < closes.length; i++) {
    const diff = closes[i] - closes[i - 1];
    if (diff >= 0) gains += diff;
    else losses += Math.abs(diff);
  }
  const avgGain = gains / period;
  const avgLoss = losses / period;
  if (avgLoss === 0) return 75;
  const rs = avgGain / avgLoss;
  return Number((100 - 100 / (1 + rs)).toFixed(1));
}

export function computeATR(candles: Candle[], period = 14): number {
  if (candles.length < 2) return 0;
  const start = Math.max(1, candles.length - period);
  let sumTR = 0;
  for (let i = start; i < candles.length; i++) {
    const curr = candles[i];
    const prev = candles[i - 1];
    const tr = Math.max(
      curr.high - curr.low,
      Math.abs(curr.high - prev.close),
      Math.abs(curr.low - prev.close)
    );
    sumTR += tr;
  }
  return Number((sumTR / (candles.length - start)).toFixed(2));
}

export function evaluateBotSignal(
  asset: MarketAsset,
  bot: BotDefinition,
  livePriceOverride?: number,
  platform: PlatformContext = 'groww-delivery'
): BotSignal {
  const candles = getEffectiveCandles(asset, livePriceOverride);
  const closes = candles.map((c) => c.close);
  const currentPrice = closes[closes.length - 1];
  const ema9Arr = computeEMA(closes, 9);
  const ema21Arr = computeEMA(closes, 21);
  const ema9 = Number(ema9Arr[ema9Arr.length - 1].toFixed(2));
  const ema21 = Number(ema21Arr[ema21Arr.length - 1].toFixed(2));
  const rsi14 = computeRSI(closes, 14);
  const atr14 = Math.max(currentPrice * 0.008, computeATR(candles, 14));

  const recent20 = candles.slice(-20);
  const support = roundPrice(Math.min(...recent20.map((c) => c.low)));
  const resistance = roundPrice(Math.max(...recent20.map((c) => c.high)));

  let action: SignalAction = 'HOLD / WATCH';
  let confidenceScore = 58;
  let entryZoneLow = roundPrice(currentPrice - atr14 * 0.45);
  let entryZoneHigh = roundPrice(currentPrice + atr14 * 0.25);
  let stopLossPrice = roundPrice(Math.max(1, currentPrice - atr14 * 1.8));
  let targetPrice = roundPrice(currentPrice + atr14 * 3.6);
  let expectedHoldWindow = '5 – 20 trading days (Swing)';
  const reasons: string[] = [];

  if (platform === 'olymp-warning') {
    action = 'AVOID / HIGH RISK';
    confidenceScore = 18;
    reasons.push(
      'Short-duration fixed-time / binary-style trades behave like high-house-edge wagers rather than equity investing.'
    );
    reasons.push(
      'RBI / SEBI caution against unauthorized overseas CFD & binary trading platforms for Indian retail users.'
    );
    reasons.push(
      'Use SEBI-registered delivery or ETF investing (e.g., Groww, Zerodha) where you own real units.'
    );
  } else if (bot.id === 'ema-momentum') {
    const bullCross = ema9 > ema21;
    if (bullCross && rsi14 >= 45 && rsi14 <= 66) {
      action = 'ACCUMULATE / BUY ZONE';
      confidenceScore = 76;
      reasons.push(`Fast EMA(9) (${formatINR(ema9, 2)}) is above slow EMA(21) (${formatINR(ema21, 2)}), confirming upward trend.`);
      reasons.push(`RSI(14) is ${rsi14}, healthy momentum without extreme overbought froth.`);
    } else if (rsi14 > 69) {
      action = 'TAKE-PROFIT / EXIT ZONE';
      confidenceScore = 71;
      reasons.push(`RSI(14) reached ${rsi14} (>69), indicating stretched short-term gains near resistance.`);
      reasons.push('Consider trailing stop-loss tighter or booking partial profits.');
    } else if (!bullCross && rsi14 < 45) {
      action = 'HOLD / WATCH';
      confidenceScore = 48;
      reasons.push(`EMA(9) is below EMA(21); wait for trend reversal confirmation before buying.`);
    } else {
      action = 'HOLD / WATCH';
      confidenceScore = 60;
      reasons.push('Trend is consolidating between EMA bands; wait for cleaner pullback or breakout.');
    }
    stopLossPrice = roundPrice(Math.max(1, Math.min(support * 0.992, currentPrice - atr14 * 1.9)));
    targetPrice = roundPrice(currentPrice + (currentPrice - stopLossPrice) * 2.1);
  } else if (bot.id === 'rsi-reversion') {
    if (rsi14 <= 44) {
      action = 'ACCUMULATE / BUY ZONE';
      confidenceScore = 74;
      entryZoneLow = roundPrice(Math.max(support, currentPrice - atr14 * 0.8));
      entryZoneHigh = roundPrice(currentPrice);
      reasons.push(`RSI(14) cooled to ${rsi14}, placing ${asset.symbol} in a value pullback zone.`);
      reasons.push(`20-day Support sits near ${formatINR(support, 2)}, offering a defined stop-loss anchor.`);
    } else if (rsi14 >= 67) {
      action = 'TAKE-PROFIT / EXIT ZONE';
      confidenceScore = 73;
      reasons.push(`RSI(14) at ${rsi14} signals mean-reversion target is largely achieved.`);
    } else {
      action = 'HOLD / WATCH';
      confidenceScore = 57;
      reasons.push(`RSI(14) is neutral at ${rsi14}; pullback bot waits for RSI <= 44.`);
    }
    stopLossPrice = roundPrice(Math.max(1, support - atr14 * 0.7));
    targetPrice = roundPrice(Math.max(resistance, currentPrice + (currentPrice - stopLossPrice) * 1.8));
    expectedHoldWindow = '1 – 4 weeks (Pullback Swing)';
  } else if (bot.id === 'atr-breakout') {
    const distFromHighPct = ((resistance - currentPrice) / resistance) * 100;
    if (distFromHighPct <= 2.4 && ema9 >= ema21 * 0.995) {
      action = 'ACCUMULATE / BUY ZONE';
      confidenceScore = 70;
      entryZoneLow = roundPrice(currentPrice * 0.996);
      entryZoneHigh = roundPrice(resistance * 1.005);
      reasons.push(`Price is within ${distFromHighPct.toFixed(1)}% of 20-day resistance (${formatINR(resistance, 2)}).`);
      reasons.push(`ATR(14) is ${formatINR(atr14, 2)}, enabling a tight 1.5× ATR risk limit.`);
    } else if (rsi14 > 72) {
      action = 'TAKE-PROFIT / EXIT ZONE';
      confidenceScore = 69;
      reasons.push(`Extended above breakout band (RSI ${rsi14}); lock in gains or raise trailing stop.`);
    } else {
      action = 'HOLD / WATCH';
      confidenceScore = 52;
      reasons.push(`Price is ${distFromHighPct.toFixed(1)}% below breakout trigger ${formatINR(resistance, 2)}.`);
    }
    stopLossPrice = roundPrice(Math.max(1, currentPrice - atr14 * 1.5));
    targetPrice = roundPrice(currentPrice + atr14 * 3.2);
    expectedHoldWindow = '3 – 12 trading days (Breakout)';
  } else {
    // gold-hedge
    const isCore = asset.category === 'Index ETF' || asset.category === 'Gold / Commodity ETF';
    if (isCore) {
      action = rsi14 > 72 ? 'HOLD / WATCH' : 'ACCUMULATE / BUY ZONE';
      confidenceScore = rsi14 > 72 ? 64 : 81;
      reasons.push(`${asset.category} serves as a core wealth-building & drawdown buffer.`);
      reasons.push('Systematic phased buying (SIP / staggered limit orders) reduces timing mistakes.');
    } else if (asset.symbol === 'ITC' || asset.symbol === 'HDFCBANK' || asset.symbol === 'TCS') {
      action = rsi14 < 65 ? 'ACCUMULATE / BUY ZONE' : 'HOLD / WATCH';
      confidenceScore = 69;
      reasons.push('Established large-cap compounder suitable for gradual delivery accumulation.');
    } else {
      action = 'HOLD / WATCH';
      confidenceScore = 54;
      reasons.push('Higher beta single stock — keep sizing modest behind Nifty 50 & Gold ETF core.');
    }
    stopLossPrice = roundPrice(Math.max(1, currentPrice - atr14 * 2.4));
    targetPrice = roundPrice(currentPrice + atr14 * 4.5);
    expectedHoldWindow = '3 – 12+ months (Positional Core)';
  }

  if (platform === 'groww-intraday') {
    expectedHoldWindow = 'Same-day square-off before 3:15 PM IST (High Risk!)';
    reasons.push('Intraday warning: 9 out of 10 retail intraday/F&O traders lose money (SEBI study). Prefer Delivery.');
  }

  const riskPerShare = Math.max(0.01, currentPrice - stopLossPrice);
  const rewardPerShare = Math.max(0.01, targetPrice - currentPrice);
  const riskRewardRatio = Number((rewardPerShare / riskPerShare).toFixed(2));

  return {
    asset,
    currentPrice,
    bot,
    action,
    confidenceScore,
    entryZoneLow,
    entryZoneHigh,
    targetPrice,
    stopLossPrice,
    riskRewardRatio,
    expectedHoldWindow,
    ema9,
    ema21,
    rsi14,
    atr14,
    support,
    resistance,
    reasons,
  };
}

export function buildCapitalAllocationPlan(
  budget: number,
  profile: RiskProfile,
  assets: MarketAsset[],
  livePrices: Record<string, number>,
  selectedSymbols: string[]
): AllocationPlan {
  const safeBudget = Math.max(0, Math.floor(budget));
  const advisories: string[] = [];

  if (safeBudget < 500) {
    advisories.push('Minimum ₹500–₹1,000 is recommended to buy ETF units like Gold BeES (~₹66) or Nifty BeES (~₹268).');
  }

  const presetWeights: Record<Exclude<RiskProfile, 'custom'>, Array<{ symbol: string; weight: number }>> = {
    conservative: [
      { symbol: 'NIFTYBEES', weight: 45 },
      { symbol: 'GOLDBEES', weight: 30 },
      { symbol: 'ITC', weight: 15 },
      { symbol: 'HDFCBANK', weight: 10 },
    ],
    balanced: [
      { symbol: 'NIFTYBEES', weight: 35 },
      { symbol: 'GOLDBEES', weight: 20 },
      { symbol: 'RELIANCE', weight: 15 },
      { symbol: 'HDFCBANK', weight: 15 },
      { symbol: 'SBIN', weight: 15 },
    ],
    growth: [
      { symbol: 'NIFTYBEES', weight: 25 },
      { symbol: 'GOLDBEES', weight: 15 },
      { symbol: 'MRF', weight: 20 },
      { symbol: 'TCS', weight: 15 },
      { symbol: 'SBIN', weight: 15 },
      { symbol: 'TATAMOTORS', weight: 10 },
    ],
  };

  let items: Array<{ symbol: string; weight: number }> = [];
  if (profile === 'custom') {
    const picks = selectedSymbols.length > 0 ? selectedSymbols : ['NIFTYBEES', 'GOLDBEES'];
    const equalWeight = Number((100 / picks.length).toFixed(1));
    items = picks.map((symbol) => ({ symbol, weight: equalWeight }));
  } else {
    items = presetWeights[profile];
  }

  const rows: AllocationRow[] = [];
  let totalSpent = 0;

  // Pass 1: Allocate whole shares based on target weights
  for (const item of items) {
    const asset = assets.find((a) => a.symbol === item.symbol);
    if (!asset) continue;
    const unitPrice = livePrices[asset.symbol] || asset.defaultPrice;
    const targetAmt = (safeBudget * item.weight) / 100;
    const candles = getEffectiveCandles(asset, unitPrice);
    const atr = Math.max(unitPrice * 0.01, computeATR(candles, 14));
    const entryLimitPrice = roundPrice(unitPrice * 0.997);
    const stopLossPrice = roundPrice(Math.max(1, unitPrice - atr * 2.0));
    const targetPrice = roundPrice(unitPrice + atr * 4.0);

    if (unitPrice > safeBudget) {
      rows.push({
        symbol: asset.symbol,
        name: asset.name,
        category: asset.category,
        unitPrice,
        targetWeightPct: item.weight,
        allocatedAmount: Math.round(targetAmt),
        shares: 0,
        actualSpent: 0,
        entryLimitPrice,
        stopLossPrice,
        targetPrice,
        maxRiskAmount: 0,
        status: 'skipped-budget',
        reason: `1 share of ${asset.symbol} costs ${formatINR(unitPrice)}, which exceeds your total ${formatINR(safeBudget)} budget. Indian equities do not support fractional shares.`,
      });
      advisories.push(
        `${asset.symbol} skipped: 1 share (${formatINR(unitPrice)}) is higher than your ${formatINR(safeBudget)} investment.`
      );
      continue;
    }

    let shares = Math.floor(targetAmt / unitPrice);
    // If user explicitly picked this stock in custom mode or budget allows 1 share when weight slice was just short
    if (shares === 0 && targetAmt >= unitPrice * 0.55 && totalSpent + unitPrice <= safeBudget) {
      shares = 1;
    }

    if (shares === 0) {
      rows.push({
        symbol: asset.symbol,
        name: asset.name,
        category: asset.category,
        unitPrice,
        targetWeightPct: item.weight,
        allocatedAmount: Math.round(targetAmt),
        shares: 0,
        actualSpent: 0,
        entryLimitPrice,
        stopLossPrice,
        targetPrice,
        maxRiskAmount: 0,
        status: 'skipped-budget',
        reason: `Target slice (${formatINR(Math.round(targetAmt))}) is smaller than 1 share (${formatINR(unitPrice)}). Increase budget or adjust picks.`,
      });
      continue;
    }

    const spent = Number((shares * unitPrice).toFixed(2));
    if (totalSpent + spent > safeBudget) {
      shares = Math.floor((safeBudget - totalSpent) / unitPrice);
    }
    const finalSpent = Number((shares * unitPrice).toFixed(2));
    totalSpent += finalSpent;
    const maxRiskAmount = Number((shares * Math.max(0, unitPrice - stopLossPrice)).toFixed(2));

    rows.push({
      symbol: asset.symbol,
      name: asset.name,
      category: asset.category,
      unitPrice,
      targetWeightPct: item.weight,
      allocatedAmount: Math.round(targetAmt),
      shares,
      actualSpent: finalSpent,
      entryLimitPrice,
      stopLossPrice,
      targetPrice,
      maxRiskAmount,
      status: shares > 0 ? 'allocated' : 'skipped-budget',
      reason:
        shares > 0
          ? `Buy ${shares} unit${shares > 1 ? 's' : ''} near limit ${formatINR(entryLimitPrice, 2)} with protective stop-loss at ${formatINR(stopLossPrice, 2)}.`
          : 'Insufficient remaining cash for 1 whole unit.',
    });
  }

  // Pass 2: Deploy remaining cash into affordable core ETFs if already in plan (GOLDBEES / NIFTYBEES)
  let remaining = Number((safeBudget - totalSpent).toFixed(2));
  for (const preferred of ['NIFTYBEES', 'GOLDBEES']) {
    const row = rows.find((r) => r.symbol === preferred && r.unitPrice <= remaining);
    if (row && remaining >= row.unitPrice) {
      const extraShares = Math.floor(remaining / row.unitPrice);
      if (extraShares > 0) {
        row.shares += extraShares;
        const extraSpent = Number((extraShares * row.unitPrice).toFixed(2));
        row.actualSpent = Number((row.actualSpent + extraSpent).toFixed(2));
        row.maxRiskAmount = Number(
          (row.shares * Math.max(0, row.unitPrice - row.stopLossPrice)).toFixed(2)
        );
        row.status = 'allocated';
        row.reason = `Buy ${row.shares} unit${row.shares > 1 ? 's' : ''} near limit ${formatINR(row.entryLimitPrice, 2)} (includes spare cash allocation).`;
        totalSpent = Number((totalSpent + extraSpent).toFixed(2));
        remaining = Number((safeBudget - totalSpent).toFixed(2));
      }
    }
  }

  const totalMaxRisk = Number(
    rows.reduce((acc, r) => acc + r.maxRiskAmount, 0).toFixed(2)
  );

  if (remaining > 0) {
    advisories.push(
      `Keep ${formatINR(remaining, 2)} unspent cash as a reserve buffer for brokerage/STT charges and dip buying.`
    );
  }

  return {
    totalBudget: safeBudget,
    totalInvested: Number(totalSpent.toFixed(2)),
    remainingCash: remaining,
    totalMaxRisk,
    profile,
    rows,
    advisories,
  };
}

export function estimateDeliveryCharges(tradeValue: number, isIntraday = false) {
  // Illustrative NSE India equity charges (approx Groww/Zerodha structure)
  const brokerage = isIntraday
    ? Math.min(20, tradeValue * 0.0003) * 2
    : Math.min(20, Math.max(0, tradeValue * 0.001)) * 2; // Buy + Sell estimate
  const stt = isIntraday ? tradeValue * 0.00025 : tradeValue * 0.001 * 2;
  const exchangeTxn = tradeValue * 0.0000325 * 2;
  const sebiFee = tradeValue * 0.000001 * 2;
  const stampDuty = isIntraday ? tradeValue * 0.00003 : tradeValue * 0.00015;
  const gst = (brokerage + exchangeTxn + sebiFee) * 0.18;
  const totalCharges = brokerage + stt + exchangeTxn + sebiFee + stampDuty + gst;
  return {
    brokerage: Number(brokerage.toFixed(2)),
    stt: Number(stt.toFixed(2)),
    exchangeAndSebi: Number((exchangeTxn + sebiFee).toFixed(2)),
    stampDuty: Number(stampDuty.toFixed(2)),
    gst: Number(gst.toFixed(2)),
    totalCharges: Number(totalCharges.toFixed(2)),
    breakevenPct: tradeValue > 0 ? Number(((totalCharges / tradeValue) * 100).toFixed(3)) : 0,
  };
}
