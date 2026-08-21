# 🛡️ Afloat — Local-First Personal Finance & AI Advisor

> **100% Private, Offline-First Personal Finance Manager, Runway Simulator, and Local LLM Financial Advisor.**  
> *Zero cloud sync. Zero third-party telemetry. All your data and machine learning inference remain strictly on your local machine (`localhost`).*

---

## 🌟 Overview

**Afloat** is a modern, privacy-focused personal financial intelligence platform. Unlike traditional cloud budget managers that upload your banking credentials and transaction histories to remote servers, Afloat stores all data locally in a JSON database on disk and connects directly to local AI models (**Ollama**, **LM Studio**, **llama.cpp**) running on `127.0.0.1`.

If no local AI daemon is active, Afloat seamlessly falls back to a **built-in deterministic financial analytics engine** with zero configuration required.

```
                  ┌────────────────────────────────────────────────────────┐
                  │               USER's LOCAL MACHINE (127.0.0.1)         │
                  │                                                        │
                  │   ┌─────────────────┐       ┌──────────────────────┐   │
                  │   │   Browser UI    │ <===> │ Next.js App Router   │   │
                  │   │ (localhost:3000)│ (SSE) │  (/api/advisor, etc) │   │
                  │   └─────────────────┘       └──────────┬───────────┘   │
                  │                                        │               │
                  │            ┌───────────────────────────┼───────────┐   │
                  │            ▼                           ▼           ▼   │
                  │   ┌─────────────────┐      ┌───────────────┐ ┌─────┴─┐ │
                  │   │  Local Database │      │  Ollama / LLM │ │ Rules │ │
                  │   │ (data/db.json)  │      │ (:11434, :1234│ │Engine │ │
                  │   └─────────────────┘      └───────────────┘ └───────┘ │
                  └────────────────────────────────────────────────────────┘
```

---

## ✨ Key Features

### 1. 🤖 100% Private Local LLM Financial Advisor
- **Real-Time Token Streaming**: Word-by-word streaming responses powered by Server-Sent Events (SSE).
- **Local Model Auto-Discovery**: Automatically detects installed local models (`llama3.2`, `deepseek-r1`, `qwen2.5`, `mistral`, `phi3`, etc.) from Ollama or LM Studio.
- **Dynamic Model Switching**: Select between local models directly from the UI dropdown.
- **PII-Sanitized Prompt Context**: Redacts sensitive account identifiers while providing rich net-worth, burn-rate, and cash-flow trajectories to the LLM.
- **Zero-Setup Offline Fallback**: Built-in deterministic rules engine calculates exact runway, bankruptcy risks, and goal deficits when local LLMs are offline.
- **Rich Markdown Formatting**: Renders bold text, bullet lists, markdown tables, and code snippets cleanly.
- **Export Advisory Reports**: Download your advisory conversations as a local `.md` markdown report.

### 2. 📊 Live Runway & Bankruptcy Risk Engine
- **Net Worth Calculation**: Continuously reconciles asset balances (checking, savings, investments) against credit card liabilities and transaction logs.
- **30-Day Discretionary Burn Rate**: Isolates non-essential spending trends from fixed recurring costs.
- **Liquid Savings Runway**: Mathematically projects time remaining before cash exhaustion in months.
- **Multi-Tier Risk Alerts**: Instant visual alerts for `Low`, `Medium`, `High`, and `Critical` bankruptcy risk levels.

### 3. 🎯 Interactive "Going Out" & Purchase Simulator
- Drag the real-time slider to test hypothetical discretionary purchases (e.g. `$500` for a vacation or electronics).
- Instantly projects:
  - New simulated net worth.
  - New simulated emergency runway in months.
  - Exact number of days/months delayed for active financial goals.

### 4. 🏆 Goal Feasibility Tracker
- Circular SVG progress rings tracking savings milestones.
- Calculates required monthly contributions based on target amount and deadlines.
- Real-time indicator tagging goals as **✅ On Track** or **⚠️ Underfunded** against current surplus savings.

### 5. 📂 Flexible Ledger & CSV Auto-Categorization
- Custom multi-format CSV tokenizer supporting bank statement exports.
- Smart keyword classifier automatically mapping descriptions to categories:
  - `Rent & Mortgage`, `Groceries`, `Dining Out`, `Transport & Gas`, `Utilities & Bills`, `Entertainment`, `Salary`, and `Discretionary`.
- Multi-account support (Checking, Savings, Credit Cards, Stock Holdings, Dmat).
- Bulk selection and deletion capabilities.

### 6. 🤖 Automated Playwright Scraper Agents
- Standalone local Playwright scripts to log into banking portals and download statements automatically without cloud aggregators.

---

## 🛠️ Technology Stack

| Layer | Technology |
| :--- | :--- |
| **Framework** | [Next.js 16 (App Router)](https://nextjs.org/) + [React 19](https://react.dev/) |
| **Language** | [TypeScript 5](https://www.typescriptlang.org/) |
| **Styling** | [Tailwind CSS v4](https://tailwindcss.com/) + Custom Glassmorphism Theme ([`globals.css`](file:///c:/Users/devde/Downloads/techforhelp/src/app/globals.css)) |
| **Icons** | [Lucide React](https://lucide.dev/) |
| **Local LLM Providers** | [Ollama](https://ollama.com/) (`http://localhost:11434`) & [LM Studio](https://lmstudio.ai/) (`http://localhost:1234`) |
| **Storage** | Local JSON Database ([`data/db.json`](file:///c:/Users/devde/Downloads/techforhelp/data/db.json)) |
| **Browser Automation** | [Playwright](https://playwright.dev/) |

---

## 📁 Project Structure

```text
techforhelp/
├── data/
│   └── db.json                  # Local database storing accounts, txs, goals, & settings
├── scripts/
│   ├── sync-bank.js             # Playwright single-bank statement scraper template
│   └── sync-agent.js            # Automated multi-account batch sync agent
├── src/
│   ├── app/
│   │   ├── api/
│   │   │   ├── accounts/        # CRUD & CSV batch import for bank/card accounts
│   │   │   ├── advisor/         # SSE streaming local LLM & heuristics advisor endpoint
│   │   │   │   └── models/      # Local model discovery (Ollama & LM Studio tags)
│   │   │   ├── goals/           # Savings goals CRUD API
│   │   │   ├── settings/        # App configuration API
│   │   │   └── transactions/   # Transaction ledger & CSV import API
│   │   ├── globals.css          # Dark-mode design system, glassmorphic UI, animations
│   │   ├── layout.tsx           # Root Next.js layout
│   │   └── page.tsx             # Main reactive single-page dashboard
│   └── lib/
│       ├── advisorEngine.ts     # Financial metrics, PII sanitizer, deterministic rules
│       ├── csvParser.ts         # CSV parsing & auto-categorization engine
│       ├── db.ts                # JSON filesystem storage layer & TypeScript interfaces
│       └── MarkdownRenderer.tsx # Zero-cloud markdown renderer for AI responses
├── PRODUCT.md                   # Product specification & privacy commitments
└── package.json                 # Project dependencies & scripts
```

---

## 🚀 Getting Started

### Prerequisites
- [Node.js](https://nodejs.org/) (v18.18 or higher recommended)
- *(Optional)* [Ollama](https://ollama.com/) for local LLM inference

### 1. Installation

```bash
# Clone the repository (or navigate to folder)
cd techforhelp

# Install dependencies
npm install
```

### 2. Run the Local Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your web browser.

---

## 🤖 Connecting a Local LLM (Ollama / LM Studio)

Afloat works out-of-the-box using its built-in rule engine. To unlock full natural language reasoning with local AI:

### Option A: Ollama (Recommended)
1. Download and install [Ollama](https://ollama.com).
2. Download and launch any model in your terminal:
   ```bash
   ollama run llama3.2
   # or: ollama run deepseek-r1:8b
   # or: ollama run qwen2.5:7b
   # or: ollama run mistral
   ```
3. Refresh Afloat in your browser. The connection badge in the advisor sidebar will turn 🟢 **Ollama Online** and list your installed models in the dropdown!

### Option B: LM Studio / LocalAI / llama.cpp
1. Start your local server in LM Studio on `http://localhost:1234`.
2. Afloat will automatically detect the OpenAI-compatible local endpoint and turn 🔵 **LM Studio Online**.

---

## 🔒 Privacy & Security Model

1. **Zero External Requests**: No transactions, financial numbers, or AI queries are ever transmitted over the public internet.
2. **Local Machine Binding**: All server routes read and write exclusively to the local filesystem (`data/db.json`).
3. **PII Scrubbing**: Account credentials or raw identifiers are sanitized in-memory before building LLM prompt context.
4. **No Third-Party Analytics**: Zero Google Analytics, Facebook Pixels, or remote telemetry scripts.

---

## 📜 Available Scripts

| Command | Description |
| :--- | :--- |
| `npm run dev` | Starts the local development server at `localhost:3000`. |
| `npm run build` | Builds the optimized production bundle with Next.js Turbopack. |
| `npm run start` | Runs the compiled production server. |
| `node scripts/sync-agent.js` | Runs the automated Playwright bank sync agent. |

---

## 📄 License

MIT License — 100% Free and Open Source. Use freely for personal offline financial management.
