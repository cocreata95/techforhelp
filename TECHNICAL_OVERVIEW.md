# 🏛️ Afloat — Technical Architecture & System Overview

> **Afloat: A Modular, Enterprise-Grade, Local-First Financial Intelligence Operating System.**  
> *Engineered for 100% data privacy, deterministic mathematical accuracy, local multi-agent reasoning, and zero-cloud execution.*

---

## 1. Architectural Blueprint

Afloat employs a decoupled, 7-layer architecture that completely separates UI presentation, API endpoints, business services, multi-agent coordination, deterministic arithmetic tools, rule evaluation, and physical storage.

```mermaid
graph TD
    subgraph Layer1 ["1. Presentation Layer"]
        UI["React Dashboard UI (src/app/page.tsx)"]
        MD["Markdown Renderer (src/lib/MarkdownRenderer.tsx)"]
        CSS["Glassmorphic Design System (src/app/globals.css)"]
    end

    subgraph Layer2 ["2. Route Handlers (API Layer)"]
        APITx["/api/transactions"]
        APIAcc["/api/accounts"]
        APIGoals["/api/goals"]
        APISettings["/api/settings"]
        APIAdvisor["/api/advisor (SSE Stream)"]
        APIModels["/api/advisor/models (Auto-Discovery)"]
    end

    subgraph Layer3 ["3. Application Services & Event System"]
        FinService["FinancialService (src/core/services/FinancialService.ts)"]
        AdvService["AdvisorService (src/core/services/AdvisorService.ts)"]
        EventBus["EventBus (src/core/events/EventBus.ts)"]
    end

    subgraph Layer4 ["4. Local Multi-Agent Layer"]
        Supervisor["SupervisorAgent (src/core/agents/SupervisorAgent.ts)"]
        RiskAgent["Risk & Runway Agent (src/core/agents/RiskAgent.ts)"]
        BudgetAgent["Budget & Burn Agent (src/core/agents/BudgetAgent.ts)"]
        GoalAgent["Goal Planning Agent (src/core/agents/GoalAgent.ts)"]
    end

    subgraph Layer5 ["5. Deterministic Tool Layer"]
        ToolRegistry["ToolRegistry (src/core/tools/ToolRegistry.ts)"]
        Tools["Financial Tools (runway, networth, budget, goals, anomalies)"]
    end

    subgraph Layer6 ["6. Analytics, Rules & Insights Engine"]
        Analytics["Deterministic Analytics Modules<br/>(netWorth, runway, cashflow, scoring, budget, goals, anomalies, forecasting)"]
        RuleEngine["RuleEngine (src/core/rules/RuleEngine.ts)"]
        InsightEngine["InsightEngine (src/core/insights/InsightEngine.ts)"]
        Reporting["ReportGenerator (src/core/reporting/ReportGenerator.ts)"]
    end

    subgraph Layer7 ["7. Storage Layer & Abstraction"]
        StorageInterface["IStorageProvider Interface"]
        JsonStorage["JsonStorageProvider (data/db.json)"]
    end

    UI --> Layer2
    Layer2 --> Layer3
    Layer3 --> EventBus
    Layer3 --> Layer4
    Layer4 --> Supervisor
    Supervisor --> ToolRegistry
    ToolRegistry --> Tools
    Tools --> Analytics
    Layer3 --> Layer6
    Layer6 --> Layer7
    Layer7 --> StorageInterface
    StorageInterface --> JsonStorage
```

---

## 2. Deep Dive: Layer-by-Layer Implementation

### 1. Storage Abstraction Layer (`src/core/storage/`)
* **`IStorageProvider`** ([`src/core/storage/IStorageProvider.ts`](file:///c:/Users/devde/Downloads/techforhelp/src/core/storage/IStorageProvider.ts)): An abstract storage interface defining CRUD operations and lifecycle hooks for transactions, accounts, goals, and settings.
* **`JsonStorageProvider`** ([`src/core/storage/JsonStorageProvider.ts`](file:///c:/Users/devde/Downloads/techforhelp/src/core/storage/JsonStorageProvider.ts)): The concrete local filesystem implementation storing data in [`data/db.json`](file:///c:/Users/devde/Downloads/techforhelp/data/db.json). Implements automatic directory creation, deduplication logic, and atomic serialization.
* **Backward-Compatible Facade** ([`src/lib/db.ts`](file:///c:/Users/devde/Downloads/techforhelp/src/lib/db.ts)): Preserves all legacy functions (`getTransactions`, `addTransaction`, `saveGoal`, `getAccounts`, etc.) by delegating directly to `JsonStorageProvider` and broadcasting domain events.

---

### 2. Internal Event System (`src/core/events/`)
* **`EventBus`** ([`src/core/events/EventBus.ts`](file:///c:/Users/devde/Downloads/techforhelp/src/core/events/EventBus.ts)): A type-safe in-memory publish-subscribe singleton. Decouples state mutations from analytics cache invalidation and notification subscribers.
* **`EventTypes`** ([`src/core/events/EventTypes.ts`](file:///c:/Users/devde/Downloads/techforhelp/src/core/events/EventTypes.ts)): Strongly-typed event definitions:
  - `TRANSACTION_ADDED`, `TRANSACTIONS_BATCH_ADDED`, `TRANSACTION_DELETED`
  - `GOAL_CREATED`, `GOAL_UPDATED`, `GOAL_DELETED`
  - `ACCOUNT_CREATED`, `ACCOUNT_DELETED`
  - `SETTINGS_UPDATED`, `CSV_IMPORTED`, `ANALYTICS_INVALIDATED`

---

### 3. Pure Deterministic Analytics Engine (`src/core/analytics/`)
A collection of pure mathematical modules that contain **zero AI dependencies**, guaranteeing 100% numerical precision and auditability:

| Analytics Module | File | Responsibilities |
| :--- | :--- | :--- |
| **Net Worth** | [`netWorth.ts`](file:///c:/Users/devde/Downloads/techforhelp/src/core/analytics/netWorth.ts) | Aggregates liquid asset accounts (checking, savings, stocks, dmat) against revolving credit card debt and unlinked ledger entries. |
| **Cash Flow** | [`cashflow.ts`](file:///c:/Users/devde/Downloads/techforhelp/src/core/analytics/cashflow.ts) | Multi-window moving averages (30-day, 60-day, 90-day) tracking expense velocity and net monthly savings rates ($$\text{Income} - \text{Burn}$$). |
| **Runway** | [`runway.ts`](file:///c:/Users/devde/Downloads/techforhelp/src/core/analytics/runway.ts) | Calculates monthly burn rate, runway months ($$\text{Net Worth} / \text{Burn Rate}$$), depletion dates, and bankruptcy risk levels (`low`, `medium`, `high`, `critical`). |
| **Budget** | [`budget.ts`](file:///c:/Users/devde/Downloads/techforhelp/src/core/analytics/budget.ts) | Category distribution percentages and 50/30/20 Needs vs. Wants allocation ratio benchmarking. |
| **Scoring** | [`scoring.ts`](file:///c:/Users/devde/Downloads/techforhelp/src/core/analytics/scoring.ts) | Transparent Financial Health Score (0–100) based on weighted factors (runway buffer, savings rate, goal progress, debt ratio). |
| **Goals** | [`goals.ts`](file:///c:/Users/devde/Downloads/techforhelp/src/core/analytics/goals.ts) | Target deadline feasibility, required monthly savings, pacing status (**✅ On Track** vs **⚠️ Underfunded**), and surplus/deficit balances. |
| **Subscriptions** | [`subscriptions.ts`](file:///c:/Users/devde/Downloads/techforhelp/src/core/analytics/subscriptions.ts) | Pattern-matching engine detecting recurring bills, software/media subscriptions, utilities, and cumulative annual drain. |
| **Anomalies** | [`anomalies.ts`](file:///c:/Users/devde/Downloads/techforhelp/src/core/analytics/anomalies.ts) | Statistical spending spikes ($> 2.5\times$ category average) and duplicate charge identification. |
| **Forecasting** | [`forecasting.ts`](file:///c:/Users/devde/Downloads/techforhelp/src/core/analytics/forecasting.ts) | Real-time purchase simulator calculating the exact impact on runway and goal delay days. |

---

### 4. Rule Engine & Insight Engine (`src/core/rules/` & `src/core/insights/`)
* **`RuleEngine`** ([`src/core/rules/RuleEngine.ts`](file:///c:/Users/devde/Downloads/techforhelp/src/core/rules/RuleEngine.ts)): Evaluates pluggable financial rules:
  - `LowSavingsRule`: Alerts on negative or razor-thin savings buffers.
  - `EmergencyFundRule`: Evaluates liquid runway against the 3-to-6 month standard.
  - `HighBurnRateRule`: Flags when discretionary spending exceeds 45% of income.
  - `SubscriptionIncreaseRule`: Flags cumulative monthly recurring subscription loads.
  - `GoalBehindScheduleRule`: Calculates monthly deficits across lagging goals.
  - `HighCreditUtilizationRule`: Flags when credit card debt approaches or exceeds liquid cash.
* **`InsightEngine`** ([`src/core/insights/InsightEngine.ts`](file:///c:/Users/devde/Downloads/techforhelp/src/core/insights/InsightEngine.ts)): Synthesizes rule outputs, anomaly spikes, and positive milestones into structured proactive observations with priority levels.

---

### 5. Deterministic Tool Layer (`src/core/tools/`)
* **`ToolRegistry`** ([`src/core/tools/ToolRegistry.ts`](file:///c:/Users/devde/Downloads/techforhelp/src/core/tools/ToolRegistry.ts)): Singleton registry managing tool discovery and typed execution for autonomous agents:
  - `calculate_runway` (`CalculateRunwayTool`)
  - `calculate_net_worth` (`CalculateNetWorthTool`)
  - `detect_subscriptions` (`DetectSubscriptionsTool`)
  - `simulate_purchase` (`SimulatePurchaseTool`)
  - `evaluate_goals` (`EvaluateGoalsTool`)
  - `audit_budget` (`AuditBudgetTool`)
  - `detect_anomalies` (`DetectAnomaliesTool`)

---

### 6. Local Multi-Agent System (`src/core/agents/`)
* **`SupervisorAgent`** ([`src/core/agents/SupervisorAgent.ts`](file:///c:/Users/devde/Downloads/techforhelp/src/core/agents/SupervisorAgent.ts)): Central intent router that delegates user prompts to specialized domain agents:
  - **`RiskAgent`** ([`src/core/agents/RiskAgent.ts`](file:///c:/Users/devde/Downloads/techforhelp/src/core/agents/RiskAgent.ts)): Insolvency, runway, and emergency cushion audits.
  - **`BudgetAgent`** ([`src/core/agents/BudgetAgent.ts`](file:///c:/Users/devde/Downloads/techforhelp/src/core/agents/BudgetAgent.ts)): Category spending breakdowns and subscription optimizations.
  - **`GoalAgent`** ([`src/core/agents/GoalAgent.ts`](file:///c:/Users/devde/Downloads/techforhelp/src/core/agents/GoalAgent.ts)): Savings goals, timeline pacing, and deadline rebalancing.

---

### 7. Application Services, Sanitizers, & Memory
* **`FinancialService`** ([`src/core/services/FinancialService.ts`](file:///c:/Users/devde/Downloads/techforhelp/src/core/services/FinancialService.ts)): High-level domain coordinator for snapshots, metrics computation, rule execution, and simulations.
* **`AdvisorService`** ([`src/core/services/AdvisorService.ts`](file:///c:/Users/devde/Downloads/techforhelp/src/core/services/AdvisorService.ts)): Manages **Server-Sent Events (SSE)** token streaming from local Ollama (`:11434`) / LM Studio (`:1234`) and handles graceful fallback to the multi-agent supervisor when offline.
* **`PiiSanitizer`** ([`src/core/sanitizers/piiSanitizer.ts`](file:///c:/Users/devde/Downloads/techforhelp/src/core/sanitizers/piiSanitizer.ts)): Masks account numbers and credentials in-memory prior to building LLM prompt context.
* **`LocalWorkingMemory`** ([`src/core/memory/LocalWorkingMemory.ts`](file:///c:/Users/devde/Downloads/techforhelp/src/core/memory/LocalWorkingMemory.ts)): Bounded in-memory sliding-window conversation memory.
* **`ReportGenerator`** ([`src/core/reporting/ReportGenerator.ts`](file:///c:/Users/devde/Downloads/techforhelp/src/core/reporting/ReportGenerator.ts)): Generates structured Markdown reports for Financial Health Scorecards and Subscription Audits.

---

## 3. Data & Execution Flow Traces

### Trace A: Adding a Transaction (Event-Driven Persistence)
```
User clicks "Record Transaction" (UI)
  │
  ▼
POST /api/transactions
  │
  ▼
src/lib/db.ts -> addTransaction()
  │
  ├─► JsonStorageProvider.addTransaction()
  │     └─► Validates deduplication & writes atomically to data/db.json
  │
  └─► eventBus.emit(TRANSACTION_ADDED, { transaction })
        └─► Invalidates cached metrics & notifies domain listeners
```

### Trace B: Local AI Advisor Chat (SSE Token Streaming & Agent Fallback)
```
User Query: "Analyze my runway and risk of bankruptcy"
  │
  ▼
POST /api/advisor
  │
  ▼
AdvisorService.createStreamingChatResponse()
  │
  ├─► FinancialService.getFinancialHealthMetrics() (Pure Analytics)
  ├─► PiiSanitizer.sanitize() -> Masks credentials
  ├─► buildSystemContextPrompt() -> Assembles rich financial snapshot
  │
  ├─► [Attempt 1]: Local Ollama (http://localhost:11434/api/chat with stream: true)
  │     └─► If Online: Streams LLM tokens directly to client via SSE
  │
  ├─► [Attempt 2]: Local LM Studio (http://localhost:1234/v1/chat/completions)
  │     └─► If Online: Streams OpenAI-compatible tokens via SSE
  │
  └─► [Fallback]: Local Multi-Agent Supervisor (Zero Setup Offline)
        └─► SupervisorAgent.execute() -> Routes to RiskAgent
              └─► RiskAgent executes CalculateRunwayTool (Exact Math)
              └─► Streams formatted Markdown response word-by-word via SSE
```

---

## 4. Quality & Compatibility Matrix

| Principle | Implementation |
| :--- | :--- |
| **Strict Backward Compatibility** | `src/lib/db.ts` and `src/lib/advisorEngine.ts` remain as fully typed facades re-exporting original APIs. |
| **API Contracts Preserved** | `/api/transactions`, `/api/accounts`, `/api/goals`, `/api/settings`, `/api/advisor`, `/api/advisor/models` match exact expected signatures. |
| **Zero Cloud Telemetry** | All AI inference, rules, and database operations execute strictly on `127.0.0.1`. |
| **Deterministic Precision** | Arithmetic logic is isolated from generative text tokens to prevent mathematical hallucinations. |
| **Single Responsibility** | Every module in `src/core/` is under 150 lines with a single, clearly defined purpose. |
| **TypeScript Build Validation** | Compiled with Next.js Turbopack, **0 TypeScript errors (`Exit Code 0`)**. |
