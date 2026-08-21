# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users
Privacy-conscious individuals looking to understand their personal financial health, track their runway, evaluate bankruptcy risk, and simulate discretionary spending impact offline.

## Product Purpose
To provide a secure, local-first finance manager and simulator that runs on localhost. It enables users to know where they stand financially, plan savings targets, simulate the visual impact of discretionary purchases in real time, and query local AI advisors privately.

## Positioning
A 100% private, offline-first personal financial analyst. Unlike cloud budget trackers, it stores data locally, supports local-network mobile sync over Wi-Fi, features a real-time spending runway simulator, and integrates with local AI models (Ollama) or local analytical rules.

## Operating Context
A local dev server running on a user's machine (localhost:3000), accessible via mobile phone browsers on the same local Wi-Fi. Input methods include manual entry, copy-pasting raw bank statement CSV rows for server-side parsing, or running local Playwright scripts to scrape account statements.

## Capabilities and Constraints
* **Local Storage**: Server-side JSON database stored at `data/db.json` on the host machine.
* **Deterministic Metrics**: Mathematical engine calculates cash balance, discretionary average burn rate, runway in months, and bankruptcy risk levels (low, medium, high, critical).
* **Goals Simulator**: Dynamic calculations mapping target amounts and dates to required savings, with real-time sliders showing timeline impacts of discretionary spending.
* **Multi-Tier AI**: Interactive chat connected to local Ollama (Llama 3, Phi 3, etc.) with a built-in offline rule heuristics fallback.
* **Network Binding**: Listens on all interfaces (`0.0.0.0`) to support mobile connection.

## Brand Commitments
* **Name**: Afloat
* **Aesthetics**: Premium dark-mode interface with glassmorphic cards, custom slider controls, and clean progress circles.

## Evidence on Hand
* Next.js App Router codebase running in `src/`.
* Persistent local database helper in [db.ts](file:///Users/saptarshidas/techforhelp/src/lib/db.ts) writing to `data/db.json`.
* Bank statement scraper template in [sync-bank.js](file:///Users/saptarshidas/techforhelp/scripts/sync-bank.js).
* Completed automated build and browser validation check.

## Product Principles
* **Local Privacy First**: Zero third-party analytics, zero cloud-sync database. Financial data never leaves the user's host machine.
* **Immediate Visual Feedback**: Discretionary spending impacts must update instantly in the UI to help users evaluate financial decisions before spending money.
* **Zero-Setup Offline Fallback**: All core dashboard analytics and advice engines must function fully offline, independent of external internet or model servers.
* **Single-Source Synchronization**: All connected local-network devices read/write to the same local host database, ensuring perfect synchronization.
