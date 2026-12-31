import React from 'react';
import {
  AlertTriangle,
  BookOpen,
  Bot,
  Calculator,
  CheckSquare,
  LayoutDashboard,
  type LucideIcon,
  Monitor,
  Smartphone,
  TrendingUp,
  Wallet,
} from 'lucide-react';
import { PageId } from '../types';
import { formatINR } from '../engine/tradingEngine';

interface LayoutProps {
  activePage: PageId;
  onNavigate: (page: PageId) => void;
  mobilePreview: boolean;
  onTogglePreview: () => void;
  paperCash: number;
  checklistPct: number;
  children: React.ReactNode;
}

const NAV_ITEMS: Array<{
  id: PageId;
  label: string;
  shortLabel: string;
  icon: LucideIcon;
  badge?: string;
}> = [
  { id: 'dashboard', label: 'Overview', shortLabel: 'Home', icon: LayoutDashboard },
  {
    id: 'how-trading-works',
    label: 'How Real Trading Works',
    shortLabel: 'Learn',
    icon: BookOpen,
    badge: 'Page 1',
  },
  {
    id: 'steps-to-start',
    label: 'Steps to Start Trading',
    shortLabel: 'Steps',
    icon: CheckSquare,
    badge: 'Page 2',
  },
  {
    id: 'signals-bots',
    label: 'Strategy Bots & Signals',
    shortLabel: 'Bots',
    icon: Bot,
  },
  {
    id: 'allocator',
    label: 'Smart Invest Allocator',
    shortLabel: 'Invest',
    icon: Calculator,
  },
  {
    id: 'paper-tools',
    label: 'Paper Trade & Tools',
    shortLabel: 'Practice',
    icon: Wallet,
  },
];

export const Layout: React.FC<LayoutProps> = ({
  activePage,
  onNavigate,
  mobilePreview,
  onTogglePreview,
  paperCash,
  checklistPct,
  children,
}) => {
  return (
    <div className={`app-shell ${mobilePreview ? 'mobile-preview' : ''}`}>
      <div className="mobile-frame" style={{ display: 'flex', minHeight: '100vh' }}>
        {/* Website Desktop Sidebar */}
        <aside className="sidebar" aria-label="Main navigation">
          <div className="brand">
            <div className="brand-logo">
              <TrendingUp size={22} />
            </div>
            <div>
              <h1>Trader</h1>
              <span>Guide • Bots • Allocator</span>
            </div>
          </div>

          <nav className="nav-list">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onNavigate(item.id)}
                  className={`nav-item ${activePage === item.id ? 'active' : ''}`}
                >
                  <Icon size={18} />
                  <span>{item.label}</span>
                  {item.badge && <span className="nav-badge">{item.badge}</span>}
                </button>
              );
            })}
          </nav>

          <div className="stat-tile" style={{ marginTop: 'auto' }}>
            <div className="stat-label">
              <span>Onboarding Ready</span>
              <span className="mono">{checklistPct}%</span>
            </div>
            <div className="progress-track">
              <div className="progress-fill" style={{ width: `${checklistPct}%` }} />
            </div>
            <span style={{ fontSize: '0.75rem', color: '#94a3b8', marginTop: 4 }}>
              Paper Balance: <strong className="mono" style={{ color: '#6ee7b7' }}>{formatINR(paperCash)}</strong>
            </span>
          </div>
        </aside>

        {/* Main Content */}
        <div className="main-area">
          <header className="topbar">
            <div className="topbar-left">
              <div className="mobile-brand-pill">
                <div className="brand-logo" style={{ width: 30, height: 30, borderRadius: 9 }}>
                  <TrendingUp size={16} />
                </div>
                <span>Trader</span>
              </div>
              <span className="pill emerald">
                Paper Cash: <span className="mono">{formatINR(paperCash)}</span>
              </span>
            </div>

            <div className="topbar-actions">
              <button
                type="button"
                className="btn btn-sm"
                onClick={onTogglePreview}
                title="Switch between Website view and Mobile App preview"
              >
                {mobilePreview ? <Monitor size={15} /> : <Smartphone size={15} />}
                <span>{mobilePreview ? 'Website View' : 'Mobile App View'}</span>
              </button>
            </div>
          </header>

          <main className="content">
            <div className="safety-banner" role="note">
              <AlertTriangle size={20} style={{ flexShrink: 0, marginTop: 2 }} />
              <div>
                <strong>Real-Money Protection Notice:</strong> No bot or app can guarantee stock market profits or predict exact future prices. All signals here are <strong>educational, rule-based technical indicators</strong> using editable reference prices. Always verify live quotes on your SEBI-registered broker (e.g., Groww/Zerodha), use a Stop-Loss, and practice in <strong>Paper Trade</strong> mode before risking real money.
              </div>
            </div>

            {children}
          </main>

          {/* Mobile App Bottom Tab Bar */}
          <nav className="mobile-bottom-nav" aria-label="Mobile navigation">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onNavigate(item.id)}
                  className={`mobile-tab ${activePage === item.id ? 'active' : ''}`}
                >
                  <Icon size={18} />
                  <span>{item.shortLabel}</span>
                </button>
              );
            })}
          </nav>
        </div>
      </div>
    </div>
  );
};
