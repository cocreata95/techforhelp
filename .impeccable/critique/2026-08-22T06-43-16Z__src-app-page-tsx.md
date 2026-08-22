---
target: src/app/page.tsx
total_score: 33
max_score: 40
na_heuristics: 
p0_count: 0
p1_count: 2
timestamp: 2026-08-22T06-43-16Z
slug: src-app-page-tsx
---
# Design Critique: Afloat Dashboard UI (`src/app/page.tsx`)

This review evaluates the user interface and user experience of the Afloat offline personal finance dashboard.

## Design Health Score

| # | Heuristic | Score | Key Issue |
|---|-----------|-------|-----------|
| 1 | Visibility of System Status | 3 | Solid progress indicators for sync and AI chat loading; navigation status is clear. |
| 2 | Match System / Real World | 4 | Financial terminology ("Runway", "Net Worth") matches target audience expectations. |
| 3 | User Control and Freedom | 3 | Modal dialogs are clear, but missing undo action for quick transaction deletes. |
| 4 | Consistency and Standards | 4 | Cohesive dark-mode glassmorphic theme used consistently across all components. |
| 5 | Error Prevention | 3 | Inputs are structured, but custom validation limits on spending thresholds are absent. |
| 6 | Recognition Rather Than Recall | 4 | Ledger, accounts, goals, and advisor chat are visible on a single screen without deep menus. |
| 7 | Flexibility and Efficiency | 2 | Lacks bulk transaction editing or keyboard shortcuts for power users. |
| 8 | Aesthetic and Minimalist Design | 4 | Premium layout with clean spacing, progress rings, and subtle indicators. |
| 9 | Error Recovery | 3 | Connection failure to Ollama gracefully falls back to built-in rules with copyable setup instructions. |
| 10 | Help and Documentation | 3 | Clear setup guide inside onboarding and fallback response blocks. |
| **Total** | | **33/40** | **Good** |

## Design Specificity Verdict

The interface is highly customized for a private, offline financial analyzer (Afloat). The glassmorphic panels, color-coded risk indicators, and goals simulator feel tailored specifically for local finance tracking.

**Deterministic Scan**: The automated design scan returned zero structural design system violations (`[]`).
**Visual Overlays**: No markup violations detected.

## Overall Impression
The interface has a premium, modern feel. Spacing is tight and clean, cards are visually distinct, and the fallback to offline heuristics is handled gracefully. The single biggest opportunity is adding keyboard hotkeys and bulk transaction actions to make entry faster.

## What's Working
1. **Interactive Goals Simulator**: Instant visual feedback via slides showing required monthly savings vs. burn rates.
2. **Offline Resilience**: Immediate fallback to rule-based insights if the local LLM isn't running.

## Priority Issues
* **[P1] No Undo on Destructive Actions**: Deleting a transaction immediately updates the database. If done accidentally, there is no quick restore.
  * **Fix**: Add a toast notification with an "Undo" button or a soft delete.
  * **Suggested command**: `/impeccable harden`
* **[P2] Missing Bulk/Batch Actions**: Users syncing statements have to delete or edit transactions one-by-one.
  * **Fix**: Add multi-select checkboxes in the ledger list with a bulk delete/categorize action.
  * **Suggested command**: `/impeccable layout`

## Persona Red Flags
* **Alex (Power User)**: Forced to click and edit transactions individually. No keyboard hotkeys to quickly navigate or log expenses. High friction for repetitive entries.
* **Jordan (First-Timer)**: Setup of the local advisor is clearly explained with copy-pasteable terminal commands, preventing confusion if Ollama isn't configured.
