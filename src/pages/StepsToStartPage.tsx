import React from 'react';
import {
  ArrowRight,
  CheckCircle2,
  Circle,
  FileCheck2,
  RotateCcw,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import { PageId } from '../types';

export interface OnboardingStep {
  id: string;
  title: string;
  timeEstimate: string;
  summary: string;
  details: string[];
  actionLabel?: string;
  actionPage?: PageId;
}

export const ONBOARDING_STEPS: OnboardingStep[] = [
  {
    id: 'step-1-emergency',
    title: 'Step 1: Separate Living Money from Trading Capital',
    timeEstimate: 'Day 1',
    summary: 'Never trade with rent money, school fees, borrowed loans, or credit cards.',
    details: [
      'Keep 3–6 months of basic expenses in a safe bank savings account or liquid fund first.',
      'Only allocate surplus money you can afford to hold calmly if the market drops 15%.',
    ],
  },
  {
    id: 'step-2-learn',
    title: 'Step 2: Learn Order Types & Paper Trade First',
    timeEstimate: 'Days 1–7',
    summary: 'Practice at least 10 virtual trades before using real cash.',
    details: [
      'Learn Limit Orders, Stop-Loss orders, and Risk-to-Reward ratios.',
      'Use Trader’s Paper Trade Simulator to test bot signals with zero financial risk.',
    ],
    actionLabel: 'Open Paper Simulator',
    actionPage: 'paper-tools',
  },
  {
    id: 'step-3-kyc',
    title: 'Step 3: Gather KYC Documents for Demat Account',
    timeEstimate: '30 mins',
    summary: 'In India, every legitimate stock broker requires SEBI KYC.',
    details: [
      'PAN Card + Aadhaar Card (linked to your active mobile number for OTP eSign).',
      'Active Bank Account + cancelled cheque / 6-month bank statement (if enabling F&O later — beginners should keep F&O OFF).',
    ],
  },
  {
    id: 'step-4-broker',
    title: 'Step 4: Open a SEBI-Registered Demat & Trading Account',
    timeEstimate: '1–2 business days',
    summary: 'Pick a transparent, regulated broker such as Groww, Zerodha, Angel One, or Dhan.',
    details: [
      'Verify SEBI registration number on the broker website before uploading documents.',
      'Avoid unregulated offshore binary/fixed-time apps promising quick doubled returns.',
    ],
  },
  {
    id: 'step-5-plan',
    title: 'Step 5: Build Your Capital Allocation Plan',
    timeEstimate: '15 mins',
    summary: 'Decide exactly how much goes into Core Index ETFs, Gold ETFs, and Stocks.',
    details: [
      'Never put 100% of your capital into a single volatile stock.',
      'Use the Smart Invest Allocator to calculate whole-share quantities within your exact budget.',
    ],
    actionLabel: 'Plan My Budget',
    actionPage: 'allocator',
  },
  {
    id: 'step-6-first-order',
    title: 'Step 6: Place Your First Small Delivery Order Using Limit Price',
    timeEstimate: 'Market Hours (9:15 AM – 3:30 PM IST)',
    summary: 'Start small (e.g., 1–5 ETF units or ₹1,000–₹2,000) in Equity Delivery.',
    details: [
      'Choose Delivery (CNC), NOT Intraday (MIS), when starting out.',
      'Enter a Limit Price instead of Market Price, then set a Stop-Loss / GTT alert.',
    ],
    actionLabel: 'Check Bot Entry Zones',
    actionPage: 'signals-bots',
  },
  {
    id: 'step-7-journal',
    title: 'Step 7: Log Every Trade & Review Weekly',
    timeEstimate: '10 mins / week',
    summary: 'Track your entry reason, exit price, fees, and emotional state.',
    details: [
      'Review whether you followed your stop-loss and target rules.',
      'Keep contract notes for annual Indian STCG/LTCG tax filing.',
    ],
    actionLabel: 'Open Trade Journal',
    actionPage: 'paper-tools',
  },
];

interface StepsToStartPageProps {
  completedSteps: string[];
  onToggleStep: (stepId: string) => void;
  onResetSteps: () => void;
  onNavigate: (page: PageId) => void;
}

export const StepsToStartPage: React.FC<StepsToStartPageProps> = ({
  completedSteps,
  onToggleStep,
  onResetSteps,
  onNavigate,
}) => {
  const completedCount = completedSteps.length;
  const totalCount = ONBOARDING_STEPS.length;
  const pct = Math.round((completedCount / totalCount) * 100);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
      <div className="card">
        <div className="card-header">
          <div>
            <span className="pill emerald" style={{ marginBottom: 8 }}>
              <FileCheck2 size={14} /> Dedicated Page 2 • Beginner Launch Checklist
            </span>
            <h2 className="card-title" style={{ fontSize: '1.3rem' }}>
              Steps Needed to Start Trading Safely
            </h2>
            <p className="card-subtitle">
              Tick off each milestone in order. Your progress saves automatically on your device across mobile and web.
            </p>
          </div>
          <button type="button" className="btn btn-sm" onClick={onResetSteps}>
            <RotateCcw size={14} /> Reset Progress
          </button>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.86rem' }}>
            <span>
              Completed <strong>{completedCount}</strong> of <strong>{totalCount}</strong> steps
            </span>
            <span className="mono" style={{ color: '#6ee7b7', fontWeight: 700 }}>
              {pct}% Ready
            </span>
          </div>
          <div className="progress-track">
            <div className="progress-fill" style={{ width: `${pct}%` }} />
          </div>
        </div>
      </div>

      {/* Checklist Cards */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        {ONBOARDING_STEPS.map((step, index) => {
          const isDone = completedSteps.includes(step.id);
          return (
            <div key={step.id} className={`step-card ${isDone ? 'completed' : ''}`}>
              <button
                type="button"
                onClick={() => onToggleStep(step.id)}
                aria-label={`Mark ${step.title} as ${isDone ? 'incomplete' : 'complete'}`}
                style={{
                  background: 'transparent',
                  border: 'none',
                  padding: 0,
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'flex-start',
                }}
              >
                <div className="step-num">
                  {isDone ? <CheckCircle2 size={19} /> : index + 1}
                </div>
              </button>

              <div style={{ flex: 1, minWidth: 0 }}>
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: 8,
                    flexWrap: 'wrap',
                  }}
                >
                  <h3 style={{ margin: 0, fontSize: '1rem' }}>{step.title}</h3>
                  <span className="pill">{step.timeEstimate}</span>
                </div>
                <p style={{ margin: '6px 0 8px', color: '#cbd5e1', fontSize: '0.88rem' }}>
                  {step.summary}
                </p>
                <ul style={{ margin: 0, paddingLeft: 18, color: '#94a3b8', fontSize: '0.83rem', lineHeight: 1.55 }}>
                  {step.details.map((d, i) => (
                    <li key={i}>{d}</li>
                  ))}
                </ul>

                <div style={{ display: 'flex', gap: 10, marginTop: 12, flexWrap: 'wrap' }}>
                  <button
                    type="button"
                    className={`btn btn-sm ${isDone ? '' : 'btn-primary'}`}
                    onClick={() => onToggleStep(step.id)}
                  >
                    {isDone ? <CheckCircle2 size={14} /> : <Circle size={14} />}
                    <span>{isDone ? 'Completed' : 'Mark Complete'}</span>
                  </button>

                  {step.actionLabel && step.actionPage && (
                    <button
                      type="button"
                      className="btn btn-sm btn-sky"
                      onClick={() => onNavigate(step.actionPage!)}
                    >
                      <span>{step.actionLabel}</span>
                      <ArrowRight size={14} />
                    </button>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      <div className="card" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          {pct === 100 ? (
            <Sparkles size={22} color="#10b981" />
          ) : (
            <ShieldCheck size={22} color="#38bdf8" />
          )}
          <div>
            <strong>
              {pct === 100
                ? 'All 7 Readiness Steps Completed!'
                : 'Ready to inspect Strategy Bots or plan your first investment budget?'}
            </strong>
            <div style={{ fontSize: '0.83rem', color: '#94a3b8' }}>
              Test any signal with virtual money first before placing real orders on Groww/Zerodha.
            </div>
          </div>
        </div>
        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
          <button type="button" className="btn" onClick={() => onNavigate('signals-bots')}>
            View Strategy Bots
          </button>
          <button type="button" className="btn btn-primary" onClick={() => onNavigate('allocator')}>
            Open Capital Allocator <ArrowRight size={15} />
          </button>
        </div>
      </div>
    </div>
  );
};
