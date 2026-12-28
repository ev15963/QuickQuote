# QuickQuote — Project Planning & Development Handoff

> **Purpose of this document**
>
> This file consolidates the full product-planning decisions made before implementation. Development will continue inside a Claude Code environment, with Gemini taking over the product/director role that ChatGPT played during planning.
>
> Treat this as the **single source of truth for the current 4-hour project scope**.

---

# 1. Project Overview

## Project Name

**QuickQuote**

Recommended repository name: `quickquote` or `quick-quote`.

## One-line Product Definition

> **A lightweight quote calculator for freelancers and small businesses that lets users enter line items, calculate subtotal, VAT, estimated profit, margin, and total, and temporarily save estimates during the current browser session.**

## Target Users

Primary users:
- Freelancers
- Solo operators
- Small business owners
- Small service providers who need to prepare a rough quote quickly

The service is intentionally **not** a full invoicing, CRM, accounting, or ERP product.

---

# 2. Original Project Constraint

This project was intentionally chosen as a **4-hour agentic coding exercise**.

The purpose is not to build a complete SaaS platform. The purpose is to complete one full development cycle:

> Idea → Scope → UI reference → Stitch mockup → Human review → Claude Code implementation → State persistence → QA → Railway deployment → Development retrospective

## Scope-control principle

Do not continuously add features. The project is successful if the core flow is polished, understandable, and deployed.

---

# 3. Educational Goal

This project is also an exercise in **agentic coding**.

## Human Director
Responsible for product direction, final judgment, scope decisions, UI approval, and deciding what not to build.

## Gemini
Takes over the planning / product-director role from ChatGPT. Gemini should review Claude Code output, identify scope creep, evaluate UX and product quality, decide what should be implemented next, convert vague feedback into actionable instructions, and challenge poor implementation decisions instead of merely approving them.

## Claude Code
Acts as implementation agent. Expected responsibilities: inspect repository before changing code, implement features, refactor when necessary, run tests/builds, report changed files and remaining problems, and avoid unnecessary architecture.

## Stitch
Used for UI exploration and visual mockups. Stitch output is a design reference, not unquestionable truth. Human judgment decides what to keep, simplify, remove, and actually implement.

---

# 4. Product Philosophy

QuickQuote should feel like a small real product, not a toy calculator, not a generic admin dashboard, and not a complicated accounting application.

The service should emphasize fast input, clear numbers, immediate feedback, low cognitive load, professional appearance, and minimal setup.

Guiding principle:

> **Make writing a quote faster than opening a spreadsheet.**

---

# 5. Main UI / UX Reference

## Primary Reference

**FreshBooks Estimates**

FreshBooks was chosen because it balances professional B2B SaaS styling, readable financial information, approachable interface, and structured quote creation.

Borrow:
- Information hierarchy
- Quote-writing workflow
- Numeric readability
- Clean B2B SaaS tone
- Clear total/subtotal presentation
- Line-item focused workflow

Do not copy:
- CRM
- Invoice conversion
- Email workflow
- Approval workflow
- Payment integration
- Full document lifecycle
- Large multi-module navigation

---

# 6. Stitch Design Direction

Several Stitch iterations were reviewed. The final preferred layout evolved into a two-column working structure.

## Left Sidebar
Minimal navigation:
- Quick Quote
- Estimate History
- Settings

Avoid fake enterprise navigation. Do not add meaningless Search, Notification, Help, or large profile systems unless those features actually exist.

## Main Header
Contains page title, short description, and `New Estimate` action. Avoid generic dashboard chrome.

## Summary Cards
Top summary area:
- Items
- Subtotal
- VAT
- Profit
- Total

Design principles: Total has strongest visual priority, Profit may use positive visual treatment, numbers are more prominent than labels, and decoration stays restrained.

## Estimate Details
Fields:
- Estimate Title
- Client Name
- Notes
- Include VAT (10%)

Important decision: **Client Name is a normal text input, not a dropdown.** There is no client database in the 4-hour version.

## Line Items
This is the most important working area.

Columns:
- Item Name
- Qty
- Unit Price
- Cost
- Amount
- Profit
- Delete

Editable: Item Name, Qty, Unit Price, Cost.
Calculated/read-only: Amount, Profit.

UI requirements:
- Item Name is the widest column
- Qty is narrow
- Numeric fields align clearly
- Editable and calculated cells look different
- Row hover acceptable
- Delete action visually weak
- Add Item easy to discover
- Horizontal scroll acceptable on narrower screens

## Right-side Final Summary
Recommended desktop ratio: about **70 / 30**.

Left:
- Estimate Details
- Line Items

Right:
- Final Summary

The right summary may be sticky.

Final Summary fields:
- Subtotal
- VAT
- Estimated Cost
- Estimated Profit
- Profit Margin
- Total

Actions:
- Save Estimate
- Copy Estimate
- Reset

`Total` has highest visual priority.

---

# 7. Calculation Rules

For each line item:

```text
Amount = Quantity × Unit Price
Cost Total = Quantity × Cost
Profit = Amount - Cost Total
```

For the estimate:

```text
Subtotal = Sum of all item Amount values
Estimated Cost = Sum of all item Cost Total values
Estimated Profit = Subtotal - Estimated Cost
VAT = Subtotal × 10%  (only when VAT is enabled)
Total = Subtotal + VAT
Profit Margin = Estimated Profit / Subtotal × 100, when Subtotal > 0
```

When Subtotal is zero, Profit Margin should safely render as 0 or another non-NaN value.

---

# 8. Important Input Rules

Handle empty values, zero values, large values, cost greater than selling price, VAT ON/OFF, item deletion, multiple items, and recalculation after editing. Never expose `NaN` or `Infinity`. Negative quantity, unit price, and cost should normally be rejected.

---

# 9. Persistence Decision

## Neon Was Considered, Then Deferred

A Neon PostgreSQL backend was initially discussed. For this **4-hour project**, it was intentionally removed from active scope. Do not add Neon unless the project is explicitly expanded later.

---

# 10. Estimate History — sessionStorage

Agreed persistence model:

> **Estimate History is temporary and survives refresh, but only for the current browser tab/session.**

Use **`sessionStorage`**.

Reason:
- React state disappears on refresh
- localStorage persists too long for the chosen MVP behavior
- sessionStorage fits the desired temporary-session workflow

---

# 11. Estimate History Behavior

Required flow:

```text
Create Estimate
→ Save Estimate
→ Store in sessionStorage
→ Open Estimate History
→ View saved estimates
→ Click estimate
→ Load estimate back into editor
→ Modify
→ Save again
→ Existing history entry updates
```

Recommended storage key:

```text
quickquote_estimates
```

The stored value must be an **array**, not a single object.

---

# 12. Estimate Data Structure

Conceptually:

```ts
type EstimateItem = {
  id: string
  itemName: string
  quantity: number
  unitPrice: number
  cost: number
}

type Estimate = {
  id: string
  title: string
  clientName: string
  notes: string
  includeVat: boolean
  items: EstimateItem[]
  createdAt: string
  updatedAt: string
}
```

Calculated values should preferably NOT be persisted. Recalculate subtotal, VAT, profit, margin, and total from raw inputs.

---

# 13. Save Estimate Rules

## New estimate
On first save:
- Generate new ID
- Set createdAt
- Set updatedAt
- Append to Estimate array
- Save full array to sessionStorage

Recommended ID: `crypto.randomUUID()`.

## Existing estimate
If loaded from History:
- Preserve ID
- Preserve createdAt
- Update fields
- Update updatedAt
- Replace matching History entry
- Do NOT create a duplicate

---

# 14. Critical History Bug to Prevent

A bug was observed where only the latest estimate appeared to remain. Two likely causes:

## Cause A
The app saves one object instead of the whole Estimate array.

## Cause B
`New Estimate` does not clear the current Estimate ID, causing each new quote to overwrite the previous one.

Required rule on `New Estimate`:

```text
currentEstimateId = null
createdAt = null
```

A fresh ID is created only when the new estimate is saved.

---

# 15. Estimate History View

Each item should display at minimum:
- Estimate Title
- Client Name
- Total
- Updated At

Sort by `updatedAt DESC`. Most recently saved/edited first.

Empty state example:

> No estimates saved in this session yet.  
> Create an estimate and save it to see it here.

---

# 16. New Estimate Behavior

`New Estimate` starts a fresh quote. It should reset current Estimate ID, createdAt, title, client name, notes, VAT setting to configured default, and line items. It must **NOT** delete History.

If unsaved changes exist, a simple browser confirm is acceptable. Do not build a complex modal system solely for this.

---

# 17. Reset Behavior

Reset only resets the current form. Reset must NOT clear History or Settings. If New Estimate and Reset feel redundant, clarify their roles later rather than expanding scope.

---

# 18. Settings Tab

Settings should have a real but minimal purpose. Agreed minimal settings:

## Currency
- KRW (₩)
- USD ($)

## Default VAT
Controls whether new Estimates start with VAT enabled.

## Default Notes
Text inserted into new estimate Notes by default. Example: `Quote valid for 14 days.`

---

# 19. Settings Persistence

Settings should use **`localStorage`**.

Storage responsibilities:

```text
React state    = current in-progress estimate
sessionStorage = temporary Estimate History for current browser session
localStorage   = persistent user defaults / Settings
```

This separation is intentional and should be preserved.

---

# 20. Settings Rules

Changing Settings affects **future new estimates**. It should NOT mutate existing estimates.

---

# 21. Functions Explicitly Excluded from the 4-hour Version

Do not implement unless scope is deliberately expanded later:
- Login
- Account creation
- Authentication
- Neon database
- Backend API
- Customer database
- CRM
- Invoice conversion
- Payment
- Email sending
- PDF generation
- Public sharing links
- Quote approval
- Automatic saving
- Cloud sync
- User-specific data
- Version history
- Full delete/archive workflow
- Complex permissions

---

# 22. Frontend Technical Direction

Recommended stack:
- React
- TypeScript
- Vite

Keep architecture simple. Avoid Redux, Zustand, server state frameworks, enterprise architecture, microservices, and excessive component fragmentation.

Possible components:

```text
App
Sidebar
Header
SummaryCards
EstimateDetails
LineItems
LineItemRow
FinalSummary
EstimateHistory
Settings
```

The exact file breakdown may differ if the existing codebase already has a good structure.

---

# 23. Styling Direction

Overall style:
- Light theme
- Modern B2B SaaS
- Calm
- Professional
- Lightweight
- Trustworthy
- Refined

Use white/light gray surfaces, blue primary accent, subtle borders, restrained shadow, good spacing, clear typography.

Avoid heavy gradients, neon, glassmorphism, excessive round cards, excessive shadows, pointless animation, and generic admin-template decoration. The goal is **refinement, not visual effects**.

---

# 24. Responsive Scope

Desktop first. Minimum expectations:
- Works well around 1280px+
- Summary cards wrap naturally at smaller widths
- Line Item table may scroll horizontally
- Layout should not break around 1024px

Do not spend the 4-hour project creating a separate mobile-first redesign.

---

# 25. Copy Estimate

`Copy Estimate` should copy a readable text representation to the clipboard. Example:

```text
Website Redesign
Client: Acme Corp

UI Design
1 × ₩500,000 = ₩500,000

Frontend Development
1 × ₩1,000,000 = ₩1,000,000

Subtotal: ₩1,500,000
VAT: ₩150,000
Total: ₩1,650,000
```

---

# 26. Save Feedback

Saving should visibly confirm success, e.g. `Estimate saved`. Do not add a large toast dependency solely for this feature.

---

# 27. QA / Release Gate

Before calling the 4-hour build complete, run this flow:

```text
Open app
→ New Estimate
→ Enter title/client
→ Add multiple items
→ Enter quantity/price/cost
→ Confirm calculations
→ Toggle VAT
→ Save Estimate A
→ New Estimate
→ Save Estimate B
→ Open History
→ Confirm both A and B exist
→ Open A
→ Edit A
→ Save
→ Confirm History still contains only one A
→ Refresh browser
→ Confirm History remains
→ Test Copy Estimate
→ Test Reset
→ Test Settings
```

---

# 28. History-specific QA

## Multiple saves
A save → New Estimate → B save → New Estimate → C save. Expected: C, B, A all exist.

## Update
Open B → edit → save. Expected: History count stays 3, B updates, and B moves to top if sorting by updatedAt.

## Refresh
Refresh page. Expected: A/B/C still exist.

## New estimate
New Estimate must not delete old History.

---

# 29. Settings QA

Test:
1. Set currency to KRW
2. Set VAT default ON
3. Add default note
4. Save Settings
5. Start New Estimate

Expected: new estimate uses KRW, VAT starts ON, and Notes contain saved default text. Reload application and confirm Settings remain.

---

# 30. Deployment

Target deployment platform: **Railway**.

For the current frontend-only 4-hour build:
- deploy the Vite/React application
- avoid unnecessary backend infrastructure
- ensure production build works
- ensure routing does not break

`sessionStorage` works in deployed environments as browser-side state. No database is required for the current MVP.

---

# 31. Original Infrastructure Discussion

Neon PostgreSQL was considered for future production use. Possible future stack:

```text
React / TypeScript / Vite
Node / TypeScript API
Neon PostgreSQL
Railway
```

This is **not current implementation scope**.

Possible later migration path:

```text
sessionStorage History
→ API
→ Neon estimates table
→ Neon estimate_items table
→ authentication
→ user-specific saved quotes
```

---

# 32. Prototype vs Product

After the 4-hour version is complete, future discussion may focus on turning QuickQuote into a real release-quality service. Evaluate in this order:

1. Functional Reliability — calculations, save/load, form state, edge cases
2. Input UX — Tab navigation, Enter-to-add, currency formatting, focus handling
3. Error Handling — invalid input, storage failures, user mistakes, unsaved changes
4. Trust — clear feedback, no silent data loss, accessible UI, predictable behavior
5. Persistence — database/authentication only after proving need
6. Real Quote Features — quote number, valid-until date, discount, custom tax, company info, logo, PDF, share URL, approval, invoice conversion

Do not add these simply because competitors have them.

---

# 33. Development Journey HTML — Final Deliverable

After implementation and deployment, Claude Code should create a standalone HTML page summarizing the development journey. Suggested filename:

```text
development-journey.html
```

The purpose is retrospective, portfolio artifact, and agentic coding learning record.

---

# 34. Development Journey HTML Suggested Structure

## Hero
`QuickQuote — From Idea to Shipped Product`

## 01 — Idea
Why this project was selected and why a utility app fit a 4-hour build.

## 02 — Scope
Original idea, MVP boundary, features deliberately excluded.

## 03 — UI Reference
FreshBooks Estimates: what was learned and what was intentionally not copied.

## 04 — Stitch Iterations
Show initial mockup, problems identified, second iteration, final working layout, and why the summary panel moved.

## 05 — Architecture
React, TypeScript, Vite, sessionStorage, localStorage, Railway.

## 06 — Agentic Workflow
Human Director, ChatGPT during initial planning, Gemini after handoff, Stitch, Claude Code.

## 07 — Implementation Decisions
Why sessionStorage instead of Neon, why Settings uses localStorage, why no login, why History is intentionally temporary.

## 08 — Problems Encountered
Include real bugs, especially the single-estimate History bug: cause, investigation, fix, lesson.

## 09 — QA
Document actual scenarios tested.

## 10 — Deployment
Railway, production URL, build issues if any.

## 11 — What Was Not Built
Be explicit.

## 12 — Lessons Learned
Focus on agentic coding: AI does not replace product judgment, scope control matters, agents require verification, UI references are inputs not answers, small projects still require QA, and finishing is different from generating code.

---

# 35. DEVLOG Recommendation

Maintain a lightweight log such as `docs/DEVLOG.md`. At meaningful checkpoints record:

```text
What changed?
Why?
What went wrong?
What did we decide?
What is next?
```

This makes the final retrospective much more accurate.

---

# 36. Recommended Claude Code Working Style

Do not simply ask Claude Code to “make the app better.” Prefer explicit roles and goals.

Examples:

**Implementation role** — Inspect the current project and implement the requested feature without expanding scope.

**QA role** — Act as a QA lead. Assume a real user will rely on this quote calculator. Find broken flows and data-loss risks.

**Senior frontend role** — Review the current code for unnecessary complexity, state bugs, calculation risks, and UX regressions.

**Product release role** — Determine whether this build satisfies the agreed release gate. Do not suggest unrelated features.

---

# 37. Priority Order From This Point

If implementation is still in progress, priority is:

1. Fix multi-estimate sessionStorage History
2. Save Estimate
3. History load/edit/update
4. Calculation correctness
5. Settings minimal implementation
6. Copy Estimate
7. Unsaved-change handling if time permits
8. QA
9. Railway deployment
10. Development journey HTML

If time becomes constrained: **History correctness and deployment outrank Settings polish.**

---

# 38. Definition of Done for the 4-hour Version

The project is complete when a user can:

> **Create → Calculate → Save → Create another → View History → Reopen → Edit → Save again → Refresh → Continue → Copy the quote**

while the interface remains visually coherent and deployed on Railway.

It does NOT require permanent accounts, cloud database, billing, invoice workflows, or production CRM functionality.

---

# 39. Handoff Note for Gemini

Gemini is taking over the product/director role from ChatGPT. Use this document as the current planning baseline.

When reviewing Claude Code output:
1. Protect the 4-hour MVP scope.
2. Check whether UI behavior matches what the interface promises.
3. Reject fake or placeholder functionality presented as real.
4. Prefer complete core workflows over additional features.
5. Treat History reliability as a core requirement.
6. Require direct verification after significant changes.
7. Distinguish bugs from design problems from product-scope problems.
8. Do not reintroduce backend/database complexity unless explicitly approved.
9. Preserve the distinction: state = current estimate, sessionStorage = temporary estimate history, localStorage = persistent settings.
10. Once the release gate passes, move to QA/deployment rather than feature expansion.

---

# 40. Final Project Principle

> **QuickQuote should be small enough to finish, but complete enough to feel real.**

The learning objective is not “AI generated a web page.”

The learning objective is:

> **A human directed multiple AI tools through product definition, reference research, UI iteration, implementation, persistence design, QA, deployment, and retrospective documentation to finish a coherent software product.**
