import { useEffect, useMemo, useState } from 'react';
import { INITIAL_ASSETS, STRATEGY_BOTS } from './data/marketData';
import { evaluateBotSignal } from './engine/tradingEngine';
import { BotSignal, JournalEntry, PageId, PaperPosition } from './types';
import { Layout } from './components/Layout';
import { DashboardPage } from './pages/DashboardPage';
import { HowTradingWorksPage } from './pages/HowTradingWorksPage';
import { StepsToStartPage, ONBOARDING_STEPS } from './pages/StepsToStartPage';
import { SignalsBotsPage } from './pages/SignalsBotsPage';
import { CapitalAllocatorPage } from './pages/CapitalAllocatorPage';
import { PaperTradeToolsPage } from './pages/PaperTradeToolsPage';

const DEFAULT_PAPER_CASH = 100000;

function readStorage<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function getPageFromHash(): PageId {
  const hash = window.location.hash.replace('#/', '').trim() as PageId;
  const valid: PageId[] = [
    'dashboard',
    'how-trading-works',
    'steps-to-start',
    'signals-bots',
    'allocator',
    'paper-tools',
  ];
  return valid.includes(hash) ? hash : 'dashboard';
}

export function App() {
  const [activePage, setActivePage] = useState<PageId>(getPageFromHash);
  const [mobilePreview, setMobilePreview] = useState<boolean>(false);

  const [completedSteps, setCompletedSteps] = useState<string[]>(() =>
    readStorage<string[]>('trader_steps_v1', [])
  );
  const [livePrices, setLivePrices] = useState<Record<string, number>>(() =>
    readStorage<Record<string, number>>('trader_live_prices_v1', {})
  );
  const [paperCash, setPaperCash] = useState<number>(() =>
    readStorage<number>('trader_paper_cash_v1', DEFAULT_PAPER_CASH)
  );
  const [positions, setPositions] = useState<PaperPosition[]>(() =>
    readStorage<PaperPosition[]>('trader_paper_positions_v1', [])
  );
  const [journal, setJournal] = useState<JournalEntry[]>(() =>
    readStorage<JournalEntry[]>('trader_journal_v1', [
      {
        id: 'seed-1',
        date: '31/12/2026',
        symbol: 'NIFTYBEES',
        side: 'BUY',
        shares: 10,
        price: 268.5,
        pnl: 0,
        emotion: 'Calm / Plan Followed',
        lesson: 'Started small with Nifty 50 ETF using a Limit Order and defined stop-loss.',
      },
    ])
  );

  useEffect(() => {
    const onHash = () => setActivePage(getPageFromHash());
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);

  useEffect(() => {
    localStorage.setItem('trader_steps_v1', JSON.stringify(completedSteps));
  }, [completedSteps]);

  useEffect(() => {
    localStorage.setItem('trader_live_prices_v1', JSON.stringify(livePrices));
  }, [livePrices]);

  useEffect(() => {
    localStorage.setItem('trader_paper_cash_v1', JSON.stringify(paperCash));
  }, [paperCash]);

  useEffect(() => {
    localStorage.setItem('trader_paper_positions_v1', JSON.stringify(positions));
  }, [positions]);

  useEffect(() => {
    localStorage.setItem('trader_journal_v1', JSON.stringify(journal));
  }, [journal]);

  const navigate = (page: PageId) => {
    window.location.hash = `#/${page}`;
    setActivePage(page);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const toggleStep = (stepId: string) => {
    setCompletedSteps((prev) =>
      prev.includes(stepId) ? prev.filter((id) => id !== stepId) : [...prev, stepId]
    );
  };

  const updatePrice = (symbol: string, price: number) => {
    setLivePrices((prev) => ({ ...prev, [symbol]: price }));
  };

  const resetPrices = () => {
    setLivePrices({});
  };

  const executePaperBuy = (
    symbol: string,
    name: string,
    shares: number,
    price: number,
    stopLoss: number,
    targetPrice: number,
    botId: PaperPosition['botId']
  ) => {
    const totalCost = Number((shares * price).toFixed(2));
    if (totalCost > paperCash || shares <= 0) return;
    setPaperCash((prev) => Number((prev - totalCost).toFixed(2)));
    setPositions((prev) => [
      {
        id: `${symbol}-${Date.now()}`,
        symbol,
        name,
        shares,
        buyPrice: price,
        stopLoss,
        targetPrice,
        botId,
        openedAt: new Date().toLocaleDateString('en-IN'),
        platform: 'Paper Simulator',
      },
      ...prev,
    ]);
  };

  const handleBotPaperBuy = (signal: BotSignal, shares: number) => {
    executePaperBuy(
      signal.asset.symbol,
      signal.asset.name,
      shares,
      signal.currentPrice,
      signal.stopLossPrice,
      signal.targetPrice,
      signal.bot.id
    );
  };

  const handleManualPaperBuy = (
    symbol: string,
    shares: number,
    stopLoss: number,
    target: number
  ) => {
    const asset = INITIAL_ASSETS.find((a) => a.symbol === symbol);
    if (!asset) return;
    const price = livePrices[symbol] || asset.defaultPrice;
    executePaperBuy(symbol, asset.name, shares, price, stopLoss, target, 'manual');
  };

  const handleClosePosition = (positionId: string) => {
    const targetPos = positions.find((p) => p.id === positionId);
    if (!targetPos) return;
    const currPrice = livePrices[targetPos.symbol] || targetPos.buyPrice;
    const proceeds = Number((currPrice * targetPos.shares).toFixed(2));
    const realizedPnl = Number(((currPrice - targetPos.buyPrice) * targetPos.shares).toFixed(2));

    setPaperCash((prev) => Number((prev + proceeds).toFixed(2)));
    setPositions((prev) => prev.filter((p) => p.id !== positionId));
    setJournal((prev) => [
      {
        id: `sell-${Date.now()}`,
        date: new Date().toLocaleDateString('en-IN'),
        symbol: targetPos.symbol,
        side: 'SELL',
        shares: targetPos.shares,
        price: currPrice,
        pnl: realizedPnl,
        emotion: 'Calm / Plan Followed',
        lesson: `Closed Paper Trade (${targetPos.botId}) at ${currPrice}.`,
      },
      ...prev,
    ]);
  };

  const handleResetPaper = () => {
    setPaperCash(DEFAULT_PAPER_CASH);
    setPositions([]);
  };

  const handleAddJournal = (entry: Omit<JournalEntry, 'id'>) => {
    setJournal((prev) => [{ ...entry, id: `j-${Date.now()}` }, ...prev]);
  };

  const topSignals = useMemo(() => {
    const defaultBot = STRATEGY_BOTS[0];
    return INITIAL_ASSETS.map((asset) =>
      evaluateBotSignal(asset, defaultBot, livePrices[asset.symbol], 'groww-delivery')
    );
  }, [livePrices]);

  const checklistPct = Math.round((completedSteps.length / ONBOARDING_STEPS.length) * 100);

  return (
    <Layout
      activePage={activePage}
      onNavigate={navigate}
      mobilePreview={mobilePreview}
      onTogglePreview={() => setMobilePreview((v) => !v)}
      paperCash={paperCash}
      checklistPct={checklistPct}
    >
      {activePage === 'dashboard' && (
        <DashboardPage
          onNavigate={navigate}
          topSignals={topSignals}
          paperCash={paperCash}
          positions={positions}
          livePrices={livePrices}
          checklistPct={checklistPct}
        />
      )}

      {activePage === 'how-trading-works' && (
        <HowTradingWorksPage onNavigate={navigate} />
      )}

      {activePage === 'steps-to-start' && (
        <StepsToStartPage
          completedSteps={completedSteps}
          onToggleStep={toggleStep}
          onResetSteps={() => setCompletedSteps([])}
          onNavigate={navigate}
        />
      )}

      {activePage === 'signals-bots' && (
        <SignalsBotsPage
          assets={INITIAL_ASSETS}
          bots={STRATEGY_BOTS}
          livePrices={livePrices}
          onUpdatePrice={updatePrice}
          onResetPrices={resetPrices}
          onPaperBuy={handleBotPaperBuy}
        />
      )}

      {activePage === 'allocator' && (
        <CapitalAllocatorPage assets={INITIAL_ASSETS} livePrices={livePrices} />
      )}

      {activePage === 'paper-tools' && (
        <PaperTradeToolsPage
          assets={INITIAL_ASSETS}
          livePrices={livePrices}
          paperCash={paperCash}
          positions={positions}
          journal={journal}
          onClosePosition={handleClosePosition}
          onResetPaperAccount={handleResetPaper}
          onManualPaperBuy={handleManualPaperBuy}
          onAddJournal={handleAddJournal}
        />
      )}
    </Layout>
  );
}

export default App;
