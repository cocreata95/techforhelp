---
target: src/app/page.tsx (onboarding)
total_score: 32
max_score: 40
na_heuristics: 
p0_count: 0
p1_count: 2
timestamp: 2026-08-22T06-45-23Z
slug: src-app-page-tsx-onboarding
---
# Design Critique: Afloat Onboarding Landing Page (`src/app/page.tsx`)

This review focuses on the onboarding wizard experience for first-time users landing on the Afloat app.

## Design Health Score

| # | Heuristic | Score | Key Issue |
|---|-----------|-------|-----------|
| 1 | Visibility of System Status | 4 | Step dot indicators clearly show current progression through the 4 onboarding steps. |
| 2 | Match System / Real World | 3 | "Ollama Endpoint URL" and "Model Tag" in Step 4 are highly technical jargon for first-time users. |
| 3 | User Control and Freedom | 3 | Good backward/forward navigation, but no option to skip onboarding and explore first. |
| 4 | Consistency and Standards | 4 | Text sizes, select menus, input styles, and buttons match standard layouts. |
| 5 | Error Prevention | 2 | Users can submit empty inputs or text in number fields, causing NaN metrics in the main view. |
| 6 | Recognition Rather Than Recall | 4 | Inputs are held in active React state; step panels are clean and focused. |
| 7 | Flexibility and Efficiency | 3 | Straightforward wizard flow, but lacks a quick "Load Demo Data" shortcut. |
| 8 | Aesthetic and Minimalist Design | 4 | Radial gradient background and dark glassmorphic cards create a premium feel. |
| 9 | Error Recovery | 2 | Database POST errors are logged to console but do not display user-facing retry feedback. |
| 10 | Help and Documentation | 3 | Step 1 features a clear privacy banner; Step 4 contains copyable terminal command helpers. |
| **Total** | | **32/40** | **Good** |

## Design Specificity Verdict
The onboarding wizard is visually premium and does a great job explaining the application's core privacy values. However, it lacks robust form validation and can be intimidating for non-technical users in Step 4.

**Deterministic Scan**: The automated design scan returned zero structural design system violations (`[]`).
**Visual Overlays**: No markup violations detected.

## Overall Impression
The first-time user experience is clean, fast, and gorgeous. Spacing is comfortable and the cognitive load is very low because info is chunked step-by-step. The biggest improvement areas are introducing validation before proceeding and renaming/simplifying Step 4 as an optional setup.

## What's Working
1. **Low Cognitive Load**: Chunking into 4 distinct steps keeps the user focused on one action at a time.
2. **Clear Value Proposition**: Step 1 communicates security and offline privacy right away.

## Priority Issues
* **[P1] Missing Form Validation**: Users can skip required income/expense fields, producing NaN values in dashboard analytics.
  * **Fix**: Validate inputs in step 2 and disable the "Next Step" button if required fields are blank or invalid.
  * **Suggested command**: `/impeccable harden`
* **[P2] Intimidating Setup in Step 4**: "Ollama Endpoint URL" and "Model Tag" terms are complex for average users.
  * **Fix**: Mark Step 4 explicitly as "Optional: Private AI" and show a clear "Skip and Finish" option.
  * **Suggested command**: `/impeccable clarify`
* **[P3] Lack of Demo Setup**: Users cannot preview the dashboard without entering real data.
  * **Fix**: Add a "Explore with Demo Data" option in Step 1 to populate mock transactions.
  * **Suggested command**: `/impeccable onboard`

## Persona Red Flags
* **Jordan (First-Timer)**: Gets stuck on Step 4 trying to figure out what an "Ollama Endpoint" is.
* **Casey (Distracted Mobile User)**: Might accidentally submit empty inputs if tapping quickly on a phone.
