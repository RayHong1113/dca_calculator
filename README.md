# DCA Calculator

**Live Demo:** [https://dca-calculator-ray.vercel.app/](https://dca-calculator-ray.vercel.app/)

## About the Project

DCA Calculator is a full-stack web application for simulating and backtesting Dollar-Cost Averaging (DCA) investment strategies, built with React, TypeScript, Vite, and Vercel Serverless Functions. Developed iteratively from a vanilla HTML/CSS/JavaScript prototype into a modular, component-driven React application, it enables investors to backtest real U.S. stocks and ETFs with split- and dividend-adjusted historical prices, compare up to five assets side by side on an interactive chart, and project long-term compound growth using a customizable fixed annual return rate.

## Screenshots

### Real Asset Backtest (Single Asset)

![Real Asset Single Backtest](docs/screenshots/real_asset_single.png)

### Multi-Asset Comparison

![Multi-Asset Comparison](docs/screenshots/real_asset_comparison.png)

### Fixed Rate Projection

![Fixed Rate Projection](docs/screenshots/fixed_rate_projection.png)

### Mobile Responsive View

<img src="docs/screenshots/phone_version.png" alt="Mobile Responsive View" width="340" />

## User Stories

- As an investor evaluating real market history, I want to search U.S. stocks and ETFs via a multi-select tag search bar and backtest my DCA schedule across custom date ranges, so that I can see how regular contributions would have performed using adjusted historical prices.
- As a user comparing multiple investment options, I want to add up to five tickers (such as `SPY`, `AAPL`, and `MSFT`) to the same chart and view a unified comparison summary table, so that I can directly compare portfolio value, investment gain, and total return against total capital invested.
- As a long-term planner, I want to switch to a Fixed Rate mode with custom expected annual return and investment period while preserving each mode's form state independently, so that I can model hypothetical compound growth over decades without losing my backtest inputs.
- As a user interacting with financial data, I want clean yearly/monthly chart axes paired with detailed hover tooltips and instant input validation, so that I can inspect month-by-month portfolio growth and immediately correct invalid dates or negative amounts.
- As a security-conscious developer, I want third-party market data requests proxied through serverless backend endpoints with edge caching and environment variables, so that API credentials stay hidden from the browser, CORS restrictions are avoided, and rate limits are respected.
- As a developer, I want a modular TypeScript codebase with clear separation of reusable UI components, custom state hooks, pure calculation utilities, and linting checks, so that the application is easy to maintain, verify, and extend.

## Technology Stack

- **Language**: TypeScript (`~6.0.3`)
- **UI Framework**: React (`^19.3.1`)
- **Build Tool**: Vite (`^8.4.5`)
- **Data Visualization**: Recharts (`^3.11.3`)
- **Market Data API**: Tiingo REST API (Ticker Search & Adjusted End-of-Day Historical Prices)
- **Backend & Deployment**: Vercel Serverless Functions (`api/search.ts`, `api/history.ts`) with Edge `Cache-Control` and Vercel Analytics (`@vercel/analytics`)
- **State & Architecture**: Modular component architecture with custom hooks (`useDcaForm`), per-mode isolated form state, and pure calculation utilities (`dcaCalculation.ts`, `realAssetCalculation.ts`)
- **Testing Framework**: Vitest (`^5.1.2`)
- **Code Quality**: ESLint (`^10.17.0`) with `typescript-eslint` and `eslint-plugin-react-hooks`
- **Version Control**: Git and GitHub (feature-branch PR workflow & Conventional Commits)

## Installation

### Prerequisites

- Node.js (`v20+` recommended) and npm
- A free [Tiingo API token](https://www.tiingo.com/) (required for **By Real Asset** mode; **By Fixed Rate** mode works without an API key)

### Local Setup

1. Clone the repository:

   ```bash
   git clone https://github.com/RayHong1113/dca_calculator.git
   cd dca_calculator
   ```

2. Install dependencies:

   ```bash
   npm install
   ```

3. Configure your local environment variable by copying `.env.example` to `.env.local`:

   ```bash
   cp .env.example .env.local
   ```

   Then add your Tiingo API token inside `.env.local`:

   ```env
   TIINGO_API_KEY=your_tiingo_api_key_here
   ```

4. Start the development server:

   ```bash
   npm run dev
   ```

5. Run unit tests, lint, and production build checks:

   ```bash
   npm test
   npm run lint
   npm run build
   ```

## Author

Ray Hong
