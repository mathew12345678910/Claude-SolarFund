# SolarFund Capital

A premium fintech portal for commercial solar PPA (Power Purchase Agreement) funding. This application enables businesses to get funded solar installations with zero upfront capital.

![SolarFund Capital](https://img.shields.io/badge/React-19.x-61DAFB?logo=react)
![TypeScript](https://img.shields.io/badge/TypeScript-5.x-3178C6?logo=typescript)
![Tailwind CSS](https://img.shields.io/badge/Tailwind-3.x-06B6D4?logo=tailwindcss)

## Features

### For Business Owners (Customers)
- **Instant Solar Analyser** - Get a quote in 60 seconds based on your business sector
- **Zero Capital Proposals** - 100% funded solar installations
- **Digital Contract Signing** - Sign Heads of Terms directly in the portal
- **Savings Projections** - 25-year cumulative savings visualization

### For Installation Partners
- **AI Document Upload** - Auto-extract data from PVSol reports, quotes, and site images
- **Live Bidding Marketplace** - Compete for funded installation projects
- **Project Management** - Track proposals from lead to signed contract
- **Team Collaboration** - Invite colleagues with role-based access

### For Fund Managers (Admin)
- **Portfolio Dashboard** - Real-time NPV, IRR, and capital deployment metrics
- **Cashflow Inspector** - Detailed year-by-year financial model view
- **Pipeline Management** - Approve, decline, or manage project status
- **AI-Powered Search** - Natural language queries like "high IRR" or "pending"

## Tech Stack

- **Frontend**: React 19 + TypeScript
- **Styling**: Tailwind CSS with custom design system
- **Charts**: Recharts
- **Icons**: Lucide React
- **PDF Processing**: PDF.js
- **AI Integration**: Google Gemini (for document parsing)

## Design System

### Typography
- **Display**: Instrument Serif (elegant headings)
- **Body**: DM Sans (clean, readable)
- **Data/Numbers**: JetBrains Mono (precise, technical)

### Colors
```css
/* Navy Base */
--navy-950: #0a1929
--navy-900: #0d2137
--navy-800: #102a43

/* Gold Accents */
--gold-500: #f59e0b
--gold-400: #fbbf24

/* Mint (Positive Metrics) */
--mint-500: #10b981
--mint-400: #34d399
```

### Animations
- Fade-in with subtle vertical movement
- Market ticker (40s infinite scroll)
- Count-up numbers on metrics
- Card shine hover effects
- Confetti celebration on contract signing

## Project Structure

```
solarfund/
├── index.html          # Entry HTML with Tailwind config
├── index.tsx           # React entry point
├── App.tsx             # Main application component
├── types.ts            # TypeScript interfaces
├── components/
│   ├── InputForm.tsx       # Project input with AI auto-fill
│   ├── ResultsDashboard.tsx # Financial results & charts
│   ├── FunderDashboard.tsx  # Admin portfolio view
│   ├── CustomerDashboard.tsx # Client portal
│   ├── LiveBids.tsx         # Bidding marketplace
│   └── SolarAnalyser.tsx    # Instant quote wizard
└── services/
    └── financialEngine.ts   # PPA solver & calculations
```

## Financial Engine

The core financial engine includes:

- **PPA Price Solver** - Binary search algorithm to find optimal PPA rate
- **IRR Calculator** - Newton-Raphson method (100 iterations max)
- **NPV Calculations** - 9% hurdle rate default
- **Grant Calculator** - Irish SEAI grants (up to €162,600)
- **Sensitivity Analysis** - Capex, term, and yield scenarios

### Default Parameters
- Minimum IRR: 12.5%
- Minimum NPV/kWp: €250
- Financing Rate: 7%
- Financing Term: 10 years
- System Degradation: 0.5%/year

## Getting Started

1. Clone the repository
2. Open `index.html` in a browser (uses CDN imports)
3. Or set up a local dev server for hot reloading

For production deployment, bundle with Vite or similar.

## License

MIT

---

Built with precision for the solar financing industry.
