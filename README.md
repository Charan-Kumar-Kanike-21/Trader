# Trader — Website & Mobile App

A responsive **Website** and **Mobile App (Installable PWA + Capacitor-ready)** built to guide beginners through real-life stock trading safely.

## Pages Included
1. **Overview (`#/dashboard`)** — Virtual Paper Portfolio summary, onboarding readiness tracker, and quick navigation.
2. **How Real Trading Works (`#/how-trading-works`)** — Dedicated Page 1 explaining Bank → SEBI Broker (Groww/Zerodha) → NSE/BSE → Demat flow, Limit/Stop-Loss/GTT orders, the 1%–2% survival rule, and why binary/fixed-time apps like Olymp Trade are unsafe.
3. **Steps to Start Trading (`#/steps-to-start`)** — Dedicated Page 2 with a persistent 7-step beginner launch checklist.
4. **Strategy Bots & Signals (`#/signals-bots`)** — 4 rule-based educational bots (EMA Momentum, RSI Reversion, ATR Breakout, Core + Gold Hedge) with editable live market prices, charts, entry/target/stop-loss zones, and 1-click Paper Buy.
5. **Smart Invest Allocator (`#/allocator`)** — Enter your exact budget (₹) and see whole-share quantities across Nifty 50 ETF, Gold ETF, and blue-chips (automatically handling high-ticket shares like MRF vs affordable ETFs like GOLDBEES).
6. **Paper Trade & Tools (`#/paper-tools`)** — Virtual ₹1,00,000 Paper Simulator, Position Size Calculator, Brokerage/STT Breakeven Estimator, and Trade Discipline Journal.

## Run Website Version Locally
```bash
npm install
npm run dev
```

## Run / Install as Mobile App
1. **Mobile Web / PWA**: Open the site on Chrome (Android) or Safari (iOS) and choose **Add to Home Screen / Install App**. You can also toggle **Mobile App View** inside the top bar on desktop.
2. **Native Android/iOS Wrapper (Capacitor)**:
   ```bash
   npm run build
   npm install @capacitor/core @capacitor/cli @capacitor/android
   npx cap add android
   npx cap open android
   ```
