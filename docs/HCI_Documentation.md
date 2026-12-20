# AutoCare Hub — HCI Design Documentation

**Course:** Human-Computer Interaction & Computer Graphics
**Institute:** Institute of Space Technology (IST), Department of Computing, Islamabad
**Semester / Section:** 5th Semester, CS-05-A
**Team:** AutoSync: Mudasir Ahmed (240201031, Team Lead), M. Hamza Tariq (240201055), Hassan Ali (240201075)
**Project:** AutoCare Hub, a vehicle maintenance and service management platform

> **About the evidence in this document**
> - Personas and scenarios are *design tools* built from the project brief and the team's understanding of vehicle owners. They are not records of interviews.
> - Section 19 is an **expert heuristic review** carried out by the team on the finished prototype. It is **not** a user test.
> - **No usability testing with real participants has been carried out yet.** Sections 17–18 and `Usability_Testing_Kit.md` give a ready-to-use plan with blank forms. All numbers in the worked examples are labelled *illustrative*.
> - All contrast ratios in Section 16 were **calculated** from the actual colour codes in `src/styles/global.css` using the WCAG 2.x formula.

---

## Table of contents
1. Introduction · 2. Problem statement · 3. Objectives · 4. PACT analysis · 5. Personas · 6. Scenarios · 7. Functional requirements · 8. Non-functional requirements · 9. MoSCoW prioritisation · 10. Task analysis (HTA) · 11. Wireframes · 12. Design alternatives · 13. Final UI design justification · 14. Nielsen heuristic mapping · 15. Shneiderman rules, Norman's model and design principles · 16. Accessibility analysis · 17. Usability testing plan · 18. UX metrics and SUS methodology · 19. Heuristic evaluation · 20. Proposed improvements · 21. Limitations · 22. Conclusion

---

## 1. Introduction

AutoCare Hub helps vehicle owners organise everything related to their vehicles in one place:
- vehicle details
- service and repair history
- maintenance expenses
- upcoming maintenance reminders
- a directory of service providers
- an informational AI assistant for common car-care questions and dashboard warning lights

The Web Technologies course defined the product and its eight modules. This HCI project focuses on **how people interact with it**:
- understanding the users
- specifying their requirements
- analysing their tasks
- iterating from wireframes to a high-fidelity prototype
- designing for accessibility
- planning how usability will be evaluated

The deliverable is a working React frontend prototype. Every visible control performs a real action, and data persists in the browser.

## 2. Problem statement

Many vehicle owners in Pakistan keep maintenance information in paper service booklets, workshop receipts, phone notes or simply in memory. This causes:
- **missed maintenance**, such as late oil changes, expired token tax or insurance, and overdue tyre rotation, which can lead to safety risks and higher repair costs;
- **no clear view of running costs**: owners cannot easily answer "how much did this car cost me this year?";
- **lost history**: when selling a car or visiting a new workshop, the service record is incomplete;
- **difficulty finding suitable workshops**, and anxiety about dashboard warning lights.

Existing generic tools (spreadsheets, calendar reminders) are not designed around vehicle tasks. They require users to remember structures and formulas, which increases cognitive load.

## 3. Project objectives

| # | Objective | How it is met |
|---|---|---|
| O1 | Understand users and context | PACT analysis, three personas, scenarios (Sections 4–6) |
| O2 | Specify clear requirements | Functional and non-functional requirements with fit criteria and MoSCoW (Sections 7–9) |
| O3 | Design around real tasks | Hierarchical Task Analysis of seven workflows (Section 10) |
| O4 | Show design progression | Low-fi → medium-fi → design alternatives → hi-fi (Sections 11–13, `/design` page) |
| O5 | Apply usability principles | Nielsen, Shneiderman and Norman mappings tied to real screens (Sections 14–15) |
| O6 | Be accessible and responsive | WCAG-oriented design, dark mode, text resizing, mobile layout (Section 16) |
| O7 | Plan evaluation | Test plan, observation sheet, SUS, metrics, severity scale (Sections 17–18) |
| O8 | Improve the design | Expert heuristic review and improvement proposals (Sections 19–20) |

---

## 4. PACT analysis

### People
| Characteristic | Description | Design implication |
|---|---|---|
| Primary users | Private vehicle owners aged roughly 20–60, mostly in cities (e.g. Islamabad, Rawalpindi, Lahore) | Plain language, local terms (token tax, Rs, km), familiar patterns |
| Technical skill | Mixed: from confident smartphone users to occasional computer users | Visible navigation, labelled icons, no hidden gestures, help page |
| Vehicle knowledge | Mostly non-experts | Explain maintenance in simple terms; the AI assistant clearly says it is general information |
| Physical / sensory | May include older users, people with low vision, colour-vision deficiency, or tremor | 4.5:1 contrast, text size setting, 44 px targets, status never shown by colour alone |
| Secondary users | Platform administrators | Separate admin area with tables, search and confirmations |

### Activities
| Activity | Frequency | Characteristics |
|---|---|---|
| Check what maintenance is due | Weekly or when notified | Short, glanceable; must be on the dashboard |
| Record a service after a workshop visit | Monthly / occasional | Form entry, often on a phone at the workshop |
| Record fuel and other expenses | Several times a month | Very short task; must be fast |
| Review spending | Monthly | Needs summaries and charts |
| Find a workshop | Occasional, sometimes urgent | Search + filter, open-now information |
| Ask a maintenance question | Occasional, sometimes worried | Needs reassurance plus clear safety advice |
| Administer the platform | Daily (admin) | Data tables, bulk overview, careful destructive actions |

### Contexts
- **Physical:** at home on a laptop; at a workshop or fuel station on a phone (outdoors, glare, one hand busy); at night (dark mode).
- **Social:** a family may share vehicles; workshop staff may be present when a service is recorded.
- **Organisational:** this is a university prototype with no backend. Data is local to the browser and providers are fictional.

### Technologies
| Aspect | Decision |
|---|---|
| Devices | Desktop, tablet and mobile browsers, using a responsive layout |
| Input | Mouse, touch, keyboard (full keyboard support and shortcuts), optional speech output |
| Output | Visual UI, toast messages, optional voice read-out of notifications and assistant replies |
| Platform | React + Vite single-page application; LocalStorage persistence; no paid APIs |

---

## 5. Personas

### Persona 1: Ayesha Khan, the regular vehicle owner (demo account)
| | |
|---|---|
| **Background** | 34, software QA engineer in Islamabad. Owns a 2019 Toyota Corolla and a 2021 Suzuki Cultus used by her family. |
| **Goals** | Keep both cars well maintained; know the yearly running cost; keep a complete history for resale. |
| **Needs** | One place for records; a quick way to log services and fuel; clear spending summaries. |
| **Behaviours** | Keeps receipts in a drawer; uses a laptop at home and her phone on the go; checks things on weekends. |
| **Technical experience** | High. Comfortable with web apps and spreadsheets. |
| **Frustrations** | Spreadsheets are tedious on mobile; she cannot tell which car costs more; receipts get lost. |
| **Expectations** | Fast data entry, consistent screens, reports she can download. |

### Persona 2: Bilal Ahmed, the busy vehicle owner
| | |
|---|---|
| **Background** | 41, sales manager in Rawalpindi. Drives a Honda Civic every day and travels often. |
| **Goals** | Never miss an oil change, token tax or insurance renewal; spend minimal time on admin. |
| **Needs** | Prominent reminders; overdue items impossible to miss; one-tap "done". |
| **Behaviours** | Mostly mobile; reacts to notifications; rarely explores menus. |
| **Technical experience** | Medium. Uses WhatsApp and banking apps; dislikes complex forms. |
| **Frustrations** | Forgot his token tax last year and paid a fine; does not remember when the last oil change was. |
| **Expectations** | Clear red/amber warnings, minimal typing, big buttons. |

### Persona 3: Sana Malik, the administrator
| | |
|---|---|
| **Background** | 29, operations officer responsible for the AutoCare Hub platform. |
| **Goals** | Keep user accounts and the provider directory accurate; monitor platform activity. |
| **Needs** | Overview statistics, searchable tables, safe edit/delete operations, an activity log. |
| **Behaviours** | Works on a desktop; performs repetitive management tasks. |
| **Technical experience** | High. |
| **Frustrations** | Accidental deletions in other systems; admin tools mixed with user screens. |
| **Expectations** | Confirmations for destructive actions, undo, a clear separation of the admin role. |

*(Sana Malik also appears as an ordinary sample user in the demo data. The admin demo account is named "Platform Administrator" to keep roles separate.)*

---

## 6. Usage scenarios

**Scenario 1: Ayesha records a service (current use).**
On Saturday, Ayesha picks up her Corolla after an oil change. While still at the workshop, she opens AutoCare Hub on her phone and taps **Log a service** on the dashboard. The form already shows today's date and suggests the workshop name as she types. She chooses "Oil Change", enters the cost and mileage, and keeps "Also record this cost in Expenses" ticked. A message confirms *"Service record added and cost added to expenses."* The vehicle's odometer updates automatically.

**Scenario 2: Bilal catches an overdue task (current use).**
Bilal opens the app on Monday morning. A red banner at the top of the dashboard says *"1 maintenance task is overdue. Annual token tax payment (Toyota Corolla Altis)."* He taps **View overdue**, pays the tax online, then taps **Mark as completed**. The item moves to the Completed tab and the banner disappears. He sees an **Undo** option in case he tapped by mistake.

**Scenario 3: Ayesha reviews spending (current use).**
At the end of the month, Ayesha opens **Expenses**, filters to "Last 3 months", and sees that fuel is her largest category (shown with an amount and a percentage). She downloads a CSV report to share with her husband.

**Scenario 4: Bilal sees a warning light (current use).**
An amber engine symbol appears on Bilal's dashboard. He opens the **AI assistant** and taps *"What does a check-engine warning mean?"*. The assistant explains the likely causes and advises a diagnostic scan, noting that a flashing light needs immediate help. He then opens **Service providers**, filters by "Electrical", ticks **Open now**, and copies the phone number of a workshop. *(Providers are fictional sample data.)*

**Scenario 5: Sana maintains the directory (current use).**
Sana logs in with the admin account and lands on the admin dashboard. In **Service providers** she adds a new tyre shop with working days and hours. In **Users** she suspends an account reported for misuse after confirming the dialog. Both actions appear in the **Activity** log.

**Scenario 6: Future use (not implemented).**
In a future version with a backend, Bilal receives a push/SMS reminder three days before his insurance renewal. When his car's odometer (read from an OBD device) passes the reminder's mileage, the oil-change reminder automatically becomes "Due". The workshop confirms his appointment request through the platform.

---

## 7. Functional requirements

Priority uses MoSCoW: **M** = Must, **S** = Should, **C** = Could, **W** = Won't this time.

| ID | Requirement | Source | Rationale | Priority | Fit criterion | Status |
|---|---|---|---|---|---|---|
| FR-01 | Users can register with name, email and password | Vehicle owners | Personal data must be separated per user | M | A new user can sign up and lands on the dashboard; duplicate emails are rejected with a message | Implemented |
| FR-02 | Users can log in and log out | Vehicle owners | Access control | M | Valid credentials open the dashboard; invalid ones show an error without revealing which field was wrong | Implemented |
| FR-03 | Users can view and edit their profile and change their password | Vehicle owners | Keep information current | S | Changes persist after page refresh | Implemented (password demo only) |
| FR-04 | Users can add, edit and delete vehicles | Ayesha | Core data | M | A vehicle added appears in the list, dashboard and form dropdowns | Implemented |
| FR-05 | Users can view vehicle details with its history | Ayesha | Single-vehicle overview | S | Details page shows specs, service timeline, reminders and total spent | Implemented |
| FR-06 | Users can add, edit, delete, search and filter service records | Ayesha | Maintenance history | M | A record can be found by type, provider or vehicle within 3 actions | Implemented |
| FR-07 | Users can record, edit and delete expenses | Ayesha | Cost tracking | M | The expense summary updates immediately after adding | Implemented |
| FR-08 | The system shows expense summaries and charts by month, category and vehicle | Ayesha | Understanding costs | S | Charts and figures change with filters; a table view is available | Implemented |
| FR-09 | Users can download an expense report | Ayesha | Sharing / record keeping | C | A CSV file downloads with the filtered rows | Implemented |
| FR-10 | Users can create, edit, complete and delete maintenance reminders | Bilal | Prevent missed maintenance | M | Reminder status changes to Completed immediately | Implemented |
| FR-11 | The system highlights overdue and due-soon reminders | Bilal | Visibility | M | Overdue items appear on the dashboard banner and in notifications | Implemented |
| FR-12 | Users can search and filter service providers and view details | Vehicle owners | Find workshops | M | Category and "open now" filters narrow the list | Implemented (fictional data) |
| FR-13 | Users can ask the AI assistant maintenance questions | Vehicle owners | Guidance | S | A reply appears within about 1 second with a disclaimer visible | Implemented (simulated) |
| FR-14 | The assistant explains common dashboard warning lights | Project brief | Safety understanding | S | Guide lists red/amber/info lights with actions | Implemented |
| FR-15 | Admin can view platform statistics, users, vehicles and activity | Sana | Platform oversight | M | Admin dashboard shows totals and searchable tables | Implemented |
| FR-16 | Admin can suspend/activate users | Sana | Moderation | S | A suspended user cannot log in | Implemented |
| FR-17 | Admin can add, edit and delete service providers | Sana | Directory accuracy | M | Changes appear in the user-facing directory | Implemented |
| FR-18 | Users can adjust theme, text size and notification preferences | Accessibility | Personalisation | S | Settings apply instantly and persist | Implemented |
| FR-19 | Users receive in-app notifications | Bilal | Awareness | S | Bell shows a count; items link to reminders | Implemented |
| FR-20 | Real email/SMS reminders and workshop booking | Bilal | Convenience | W | — | Not in scope (no backend) |
| FR-21 | Real AI model integration | Project brief | — | W | — | Not in scope (no paid API) |

## 8. Non-functional requirements

| ID | Category | Requirement | Rationale | Priority | Fit criterion |
|---|---|---|---|---|---|
| NFR-01 | Usability (effectiveness) | First-time users can complete the 7 core tasks without help | Learnability | M | ≥ 80 % task completion in testing (Section 18) |
| NFR-02 | Usability (efficiency) | Logging an expense takes ≤ 6 actions from the dashboard | Frequent task | S | Measured clicks/actions on the observation sheet |
| NFR-03 | Satisfaction | Users rate the system above average | User experience | S | Mean SUS score ≥ 68 |
| NFR-04 | Accessibility (contrast) | Normal text contrast ≥ 4.5:1 in light and dark modes | WCAG 2.x AA | M | Calculated ratios (Section 16) |
| NFR-05 | Accessibility (keyboard) | Every function usable with the keyboard; focus always visible | Motor impairments, power users | M | Tab-through test of every page |
| NFR-06 | Accessibility (targets) | Interactive targets ≥ 44 × 44 px (small inline links ≥ 32 px) | Touch / tremor | M | CSS token `--touch-target: 44px` |
| NFR-07 | Learnability | Same navigation, layout and button styles on every page | Consistency | M | Design-system review |
| NFR-08 | Responsive design | Usable at 360 px, 768 px and ≥ 1280 px widths | Mobile context | M | Screenshots at mobile, tablet and desktop sizes |
| NFR-09 | Error prevention | Destructive actions need confirmation and offer Undo | Safety | M | All deletes use ConfirmDialog + Undo toast |
| NFR-10 | Data clarity | Status uses text + colour + position; money shown as "Rs 12,500"; dates as "20 Dec 2026" | Recognition | M | Visual inspection |
| NFR-11 | Performance | Pages respond to input in < 100 ms; simulated loading ≤ 1 s | Perceived speed | S | No network calls; build size ≈ 137 kB gzipped JS |
| NFR-12 | Reliability | Data survives page refresh; storage errors do not crash the app | Trust | M | Refresh test; `saveData` catches quota errors |
| NFR-13 | Honesty / transparency | Simulated features are clearly labelled | Ethics | M | Demo notes on AI, providers, email and password reset |

## 9. MoSCoW prioritisation summary

| Must have | Should have | Could have | Won't have this time |
|---|---|---|---|
| Signup/login, vehicle CRUD, service CRUD, expense CRUD, reminders with overdue highlighting, provider search, admin dashboard and provider management, accessibility basics, responsive layout, confirmations | Profile editing, vehicle details page, expense charts, AI assistant and warning-light guide, user suspension, notifications, dark mode and text size, voice demo | CSV export, favourite providers, keyboard shortcuts, vehicle photos, SUS calculator page | Real backend and authentication, email/SMS reminders, real booking, real AI API, payments, OBD/telematics integration |

---

## 10. Task analysis: Hierarchical Task Analysis (HTA)

Notation: numbers are subtasks; the **Plan** gives the order. Items in *(brackets)* are optional.

### HTA 1: Register and log in
```
0. Access AutoCare Hub account
├── 1. Open the website
├── 2. Register (new users)
│   ├── 2.1 Click "Get started" / "Create account"
│   ├── 2.2 Enter full name
│   ├── 2.3 Enter email
│   ├── 2.4 Create password (watch live checklist)
│   ├── 2.5 Confirm password
│   ├── 2.6 Tick terms (optionally read them)
│   └── 2.7 Click "Create account" → dashboard
├── 3. Log in (returning users)
│   ├── 3.1 Enter email
│   ├── 3.2 Enter password (optionally show it)
│   ├── 3.3 (Tick / untick "Remember me")
│   └── 3.4 Click "Log in"
└── 4. Recover from errors
    ├── 4.1 Read the field / form error
    ├── 4.2 Correct the field (focus moves to it automatically)
    └── 4.3 (Use "Forgot password?")
Plan 0: do 1; if new user do 2, else do 3; if an error appears do 4 then repeat 2.7 or 3.4.
```

### HTA 2: Add a new vehicle
```
0. Add vehicle
├── 1. Open Vehicles (sidebar, "V" key, or dashboard quick action)
├── 2. Click "Add vehicle" → dialog opens
├── 3. Fill details
│   ├── 3.1 Choose make (list)       ├── 3.4 Enter registration
│   ├── 3.2 Enter model              ├── 3.5 Choose fuel type (list)
│   ├── 3.3 Enter year               ├── 3.6 Enter mileage
│   └── 3.7 (Enter colour, upload photo)
├── 4. Click "Add vehicle"
└── 5. Confirm success (toast + new card in list)
Plan 0: 1-2-3-4-5. If validation fails at 4, the form shows a summary and focuses the first error → correct → 4.
```

### HTA 3: Record a vehicle service
```
0. Record service
├── 1. Open Service records (or "Log a service" quick action / vehicle details)
├── 2. Click "Add service record"
├── 3. Enter details
│   ├── 3.1 Select vehicle   ├── 3.2 Select service type   ├── 3.3 Check date (pre-filled with today)
│   ├── 3.4 Enter provider (suggestions shown)  ├── 3.5 (Enter mileage — warning if lower than odometer)
│   ├── 3.6 Enter cost      └── 3.7 (Enter description)
├── 4. (Keep / untick "Also record this cost in Expenses")
├── 5. Click "Add record"
└── 6. Verify the record in the table (toast confirms the expense was added)
Plan 0: 1-2-3-4-5-6; 3.5 and 3.7 are optional.
```

### HTA 4: Track maintenance expenses
```
0. Track expenses
├── 1. Open Expenses
├── 2. Add an expense
│   ├── 2.1 Click "Add expense"  ├── 2.2 Select vehicle  ├── 2.3 Select category
│   ├── 2.4 Enter amount  ├── 2.5 Check date  ├── 2.6 (Note)  └── 2.7 Save
├── 3. Review spending
│   ├── 3.1 (Filter by vehicle / category / period)
│   ├── 3.2 Read summary cards
│   ├── 3.3 Read monthly / category / vehicle charts (optionally "Show table")
│   └── 3.4 (Search transactions)
└── 4. (Download CSV report)
Plan 0: 1 then 2 and/or 3 in any order; 4 optional.
```

### HTA 5: View upcoming maintenance reminders
```
0. Check reminders
├── 1. Look at the dashboard (overdue banner, "Due in next 30 days", Upcoming list) or the bell
├── 2. (Open Reminders page → choose tab: Upcoming / Overdue / Completed / All)
├── 3. Read the reminder (title, vehicle, due date, relative days, status label)
└── 4. Act
    ├── 4.1 Mark as completed (→ Undo available)
    ├── 4.2 (Edit)  └── 4.3 (Delete → confirm)
Plan 0: 1; if more detail is needed do 2; do 3; do 4 when the task is done.
```

### HTA 6: Find a service provider
```
0. Find provider
├── 1. Open Service providers
├── 2. Narrow the list
│   ├── 2.1 (Type in search)  ├── 2.2 (Pick category chip)
│   ├── 2.3 (Tick "Open now")  └── 2.4 (Sort by rating / name)
├── 3. Compare cards (rating, address, hours, open/closed badge)
├── 4. Click "View details"
└── 5. Act: (Copy phone number) / (Request appointment — demo) / (Save as favourite)
Plan 0: 1-2-3-4-5; subtasks of 2 in any order.
```

### HTA 7: Ask the AI vehicle care assistant
```
0. Get maintenance guidance
├── 1. Open AI assistant
├── 2. Read the disclaimer
├── 3. Ask
│   ├── 3.1 Click a suggested question, OR
│   └── 3.2 Type a question and press Enter / Send
├── 4. Wait (typing indicator)
├── 5. Read the answer (optionally "Read aloud" if voice is on)
└── 6. (Consult the warning-lights guide) / (Ask a follow-up) / (Clear conversation → confirm)
Plan 0: 1-2-3-4-5; repeat 3–5 as needed; 6 optional.
```

---

## 11. Wireframes

The wireframes are part of the prototype. Open **`/design` → "Low fidelity"** (screenshot `docs/screenshots/28-design-lowfi.png`).

| Screen | Structural decisions made at low fidelity |
|---|---|
| Login | Two-column layout: brand/benefits panel on the left and a single-column form on the right. The primary button is full width. A demo-account helper sits below the form. |
| Dashboard (desktop) | Persistent left sidebar. Order of content: overdue alert → 4 summary cards → quick actions → reminders + recent services side by side → vehicle overview. |
| Vehicles list | Page title with the primary action on the right; search/filter bar; card grid with photo placeholder, specs and three actions. |
| AI assistant | Disclaimer above the chat; chat area with input at the bottom; warning-light guide in a side column. |
| Dashboard (mobile) | Sidebar collapses into a menu; stats in a 2 × 2 grid; bottom tab bar for thumb reach. |

**Medium fidelity** (`/design` → "Medium fidelity", screenshot `29-design-midfi.png`) adds:
- real labels and numbers
- realistic spacing and the type scale

It stays grayscale. This stage was used to agree on wording, for example "Service records" rather than "Logs", "Due soon" rather than "Pending", and form field order. Status was shown with text labels *before* colour was added, which guaranteed that colour would never be the only cue.

**High fidelity** is the running application (screenshots 01–27).

## 12. Design alternatives (User Dashboard)

Both alternatives serve the same goal, *"see what needs attention for my vehicles and act on it"*. Both contain equivalent information (alerts, four summary figures, reminders, recent services, vehicles, quick actions) and offer the same functions. See `/design` → "Design alternatives" (screenshot `30-design-alternatives.png`).

| Criterion | **A: Sidebar + card grid** | **B: Top tabs + single activity feed** |
|---|---|---|
| Visibility of status | Overdue alert and 4 figures visible without scrolling | Status mixed into the feed; overdue items can scroll away |
| Recognition vs recall | All 7 modules always visible | 4 tabs + "More"; other modules hidden |
| Scanning / hierarchy | Grouped panels by type | One list; each item must be read |
| Mobile fit | Needs adaptation | Naturally mobile-friendly |
| Learnability | Familiar dashboard pattern | Familiar social-feed pattern |
| Scalability | New module = one sidebar item | Tab bar runs out of space |

**Advantages of A:** strong visibility of system status; recognition rather than recall; clear grouping (Gestalt proximity); scales to eight modules.
**Disadvantages of A:** takes horizontal space; needs a separate mobile adaptation.
**Advantages of B:** simple, chronological, mobile-first.
**Disadvantages of B:** urgent items compete with routine ones; hidden navigation increases memory load; the feed gets long.

**Decision: Alternative A.** The dashboard's main job is visibility of system status (Nielsen #1), which matters especially for the *busy owner* persona, who must notice overdue work immediately. A keeps the alert and summary above the fold and every module visible (Nielsen #6). B's strength was incorporated into A: on screens narrower than 900 px the sidebar becomes an off-canvas menu and a **bottom tab bar** provides thumb-reachable access to Home, Vehicles, Reminders, Assistant and More.

## 13. Final UI design justification (including Lab 10 UI graphics concepts)

### Colour
| Role | Light mode | Dark mode | Reason |
|---|---|---|---|
| Primary (navy) | `#12355B` | `#8CC4FF` | Navy suggests trust and is common in automotive branding; strong contrast for primary buttons |
| Accent (teal) | `#0F766E` | `#2DD4BF` | Teal is *analogous* to navy (neighbouring blue-green hues), so the palette stays calm and coherent |
| Success / Warning / Error | `#15803D` / `#B45309` / `#B91C1C` | `#4ADE80` / `#FBBF24` / `#F87171` | Follows the **traffic-light convention** that drivers already know from dashboard lights (match with the real world) |
| Info | `#1D4ED8` | `#93C5FD` | Upcoming items and links |
| Neutrals | `#F3F6FA` background, `#FFFFFF` surface, `#0F1C2E` text | `#0B1320` / `#121C2C` / `#E6EDF6` | Low-saturation backgrounds keep attention on content |

- **Complementary contrast** is used sparingly: amber/red warnings stand out against the blue/teal base. Attention goes to what needs action.
- **Dark mode** uses its own selected colours. It is not an automatic inversion. Light tints become brighter tints, and every pair was re-checked (Section 16).
- **Status is never colour-only.** Every status has a text label ("Overdue", "Due soon"), and reminder cards also use a coloured left border.

### Typography
- **Two families:** *Poppins* for headings (geometric, friendly, strong hierarchy) and *Inter* for body text (designed for screen legibility). System fonts are the fallback when offline.
- **Scale:** 13 / 14 / 16 / 18 / 22 / 28 / 40 px. Body text is 16 px with 1.55 line height; nothing important is smaller than 13 px.
- All sizes use `rem`, so the **Text size** setting scales the whole interface (100 % / 112.5 % / 125 %).

### Visual hierarchy, alignment and spacing
- Hierarchy order on every page: **page title → primary action (top right) → filters → summary → details**.
- A 4 px spacing scale (4, 8, 12, 16, 24, 32, 48, 64 px), consistent card padding and a left-aligned grid create alignment and Gestalt proximity.
- Numbers use tabular figures and are right-aligned in tables for easy comparison.

### Icons and assets (raster vs vector)
- One icon library, **Lucide**: consistent 2 px stroke line icons. Every icon sits next to a text label, or has an `aria-label` when it stands alone (edit/delete).
- The logo and favicon are **SVG vectors**, so they stay sharp at every size and in both themes.
- User-uploaded vehicle/profile photos are **raster** images. They are size-limited (≤ 300 KB / 200 KB) to keep storage small, and they use `object-fit: cover` so they don't distort.
- The landing-page "dashboard preview" is built with HTML/CSS, not a screenshot, so it scales and stays crisp.

### Charts
- Only three simple charts, each answering one question: *how has spending changed over time?* (columns), *which category?* (horizontal bars), *which vehicle?* (horizontal bars).
- Each chart has one colour and visible value labels, a hover/focus tooltip, and a **"Show table"** alternative. No pie charts and no dual axes.

---

## 14. Nielsen's 10 usability heuristics: where they appear

| # | Heuristic | Concrete application in AutoCare Hub |
|---|---|---|
| 1 | Visibility of system status | Toasts after every save/delete; red overdue banner on the dashboard; bell count; "Showing 7 of 9 records"; loading spinner on login/signup; typing indicator in the assistant; active nav item highlighted; vehicle health badge |
| 2 | Match between system and real world | Rs currency, km, "token tax", local registration format (LEA-1234); traffic-light colours for status; licence-plate style badge on vehicle cards; warning-light guide using red/amber/green conventions |
| 3 | User control and freedom | Cancel on every dialog; Esc closes dialogs and menus; **Undo** after deleting vehicles, records, expenses, reminders, providers and after completing reminders; "Reopen" completed reminders; "Discard changes" on profile; "Clear filters" |
| 4 | Consistency and standards | Same sidebar, page header, button styles and form layout everywhere; primary action always top-right; destructive actions always red with confirmation; one icon set; shared `FormField`, `Modal` and `useForm` components |
| 5 | Error prevention | Dropdowns instead of free text (make, fuel, type, category); date pickers with `max = today` for past events; live password checklist; "Save changes" disabled until something changes; delete dialogs list linked records; mileage-lower-than-odometer warning; Cancel has initial focus in delete dialogs |
| 6 | Recognition rather than recall | All modules visible in the sidebar; provider name suggestions (datalist); category chips; reminder type pre-fills the title; suggested questions in the assistant; vehicle odometer shown as a hint while logging a service |
| 7 | Flexibility and efficiency of use | Dashboard quick actions open forms directly; keyboard shortcuts (D, V, S, E, R, P, A, ?); Enter to send in chat; "Also record in expenses" saves a second task; one-click demo account fill |
| 8 | Aesthetic and minimalist design | Restrained palette; one primary button per area; dashboard limited to what needs attention; charts only where they aid understanding; optional fields marked "(optional)" rather than cluttering with asterisks |
| 9 | Help users recognise, diagnose and recover from errors | Messages say what went wrong **and how to fix it** ("Use letters then numbers, for example LEA-1234"); a form-level alert counts the errors; focus moves to the first invalid field; red border + icon + text (not colour alone); login error does not blame one field |
| 10 | Help and documentation | Help page with FAQ; keyboard shortcut list (also on "?"); field hints; descriptions under every setting; demo notes explaining simulated features; README |

## 15. Shneiderman's Eight Golden Rules, Norman's model and design principles

### 15.1 Shneiderman's Eight Golden Rules
| Rule | Application |
|---|---|
| 1. Strive for consistency | Design tokens in one CSS file; reusable components; identical CRUD flow (Add → dialog → toast) across vehicles, services, expenses, reminders and providers |
| 2. Enable frequent users to use shortcuts | Single-key navigation shortcuts (can be turned off in Settings); quick actions; Enter-to-send |
| 3. Offer informative feedback | Specific toasts ("Expense of Rs 7,000 added"); live result counts; "Strength: Fair"; field-level errors; voice read-out option |
| 4. Design dialogs to yield closure | Every flow ends with a clear confirmation and the new item visible in its list; signup ends on the dashboard with a welcome; forgot-password ends with a "Back to login" button |
| 5. Offer error prevention and simple error handling | Constrained inputs, validation on blur, error summary, focus on the first error |
| 6. Permit easy reversal of actions | Undo toasts, reopen reminders, discard profile changes, cancel dialogs |
| 7. Support internal locus of control | The user starts every action; nothing is deleted or sent automatically; settings change only when the user toggles them; simulated features never claim to contact anyone |
| 8. Reduce short-term memory load | Visible navigation; relative dates ("in 5 days"); current odometer shown in the service form; filters stay visible above the results |

### 15.2 Norman's execution–evaluation cycle (key actions)
| Action | 1. Goal | 2. User action (execution) | 3. System response | 4. Feedback | 5. Evaluation (how the user knows) |
|---|---|---|---|---|---|
| Add vehicle | Track a new car | Click "Add vehicle", fill the form, press "Add vehicle" | Validates, saves to state + LocalStorage | Toast "Honda City added successfully" | New card appears in the grid and the vehicle is available in all dropdowns |
| Complete reminder | Record that tax was paid | Click "Mark as completed" | Sets completed + date | Toast with Undo; tab counts change | Item moves to "Completed"; dashboard banner disappears |
| Log in | Access account | Enter email/password, press "Log in" | Checks credentials (600 ms simulated) | Spinner "Logging in…", then welcome toast | Dashboard with the user's name |
| Ask assistant | Understand a warning light | Click a suggested question | Rule-based reply after 0.9 s | Typing indicator, then answer | Answer appears under the question with a time stamp |

**Gulf of execution** is reduced by visible primary buttons labelled with verbs ("Add vehicle", "Log a service"), quick actions on the dashboard, and constrained inputs.
**Gulf of evaluation** is reduced by immediate toasts, live counts, status badges and items appearing exactly where the user expects them.

### 15.3 Design principles (Norman)
| Principle | Application |
|---|---|
| Visibility | All modules in the sidebar; primary actions top-right; overdue banner |
| Feedback | Toasts, spinners, typing indicator, live password checklist, hover/focus states |
| Constraints | Dropdowns, `type="number"`/`date` inputs, `max` dates, disabled "Send" when the message is empty, disabled "Save" when nothing changed |
| Mapping | Overdue → red, due soon → amber, OK → green; the switch thumb moves right for "On" and shows the text "On"/"Off"; charts ordered left-to-right by month |
| Consistency | Shared components and tokens (Section 14 #4) |
| Affordance | Buttons look raised/filled; cards that are links have hover borders; inputs have visible borders; the cursor changes on clickable items |

### 15.4 Usability and UX goals
| Goal | How the design supports it |
|---|---|
| Effectiveness | All 8 modules work end-to-end in the prototype |
| Efficiency | Quick actions, shortcuts, auto-expense creation, pre-filled dates |
| Safety | Confirmations, Undo, safety advice in the assistant (e.g. Rescue 1122 for emergencies) |
| Utility | Covers the full lifecycle: vehicle → service → expense → reminder → provider |
| Learnability | Familiar dashboard pattern, plain language, help page |
| Memorability | Consistent layout; labelled icons; stable navigation order |
| UX goals (satisfying, reassuring, trustworthy) | Calm palette, friendly copy, honest labelling of demo features |

---

## 16. Accessibility analysis

### 16.1 Contrast (calculated, WCAG 2.x formula)
| Pair | Light ratio | Dark ratio |
|---|---|---|
| Body text on surface | 17.13 : 1 | 14.50 : 1 |
| Muted text on surface | 7.03 : 1 | 8.40 : 1 |
| Muted text on page background | 6.48 : 1 | 9.14 : 1 |
| Primary button text | 12.46 : 1 | 9.74 : 1 |
| Accent button text | 5.47 : 1 | 7.77 : 1 |
| Danger button text | 6.47 : 1 | 6.62 : 1 |
| Success button text | 5.02 : 1 | 8.55 : 1 |
| Links | 6.70 : 1 | 9.33 : 1 |
| Error message text | 6.47 : 1 | 6.18 : 1 |
| Status badges (success / warning / danger / info) | 8.30 / 8.42 / 8.20 / 8.49 | 10.56 / 11.12 / 11.20 / 10.02 |
| Sidebar text on navy | 11.09 : 1 | — |

All pairs exceed the **4.5 : 1** minimum for normal text.

### 16.2 Other accessibility features
| Area | Implementation |
|---|---|
| Typography | 16 px base; Inter for legibility; line height 1.55; text size setting up to 125 %, with all spacing in rem so layouts reflow |
| Touch targets | `--touch-target: 44px` for buttons, inputs, nav links, switches, chips and checkboxes (larger clickable label areas); mobile tab bar items are 60 px tall |
| Keyboard | Everything is reachable with Tab; "Skip to main content" is the first tab stop; native `<dialog>` traps focus and closes with Esc; focus returns to the opening button; tabs support arrow keys; after navigation, focus moves to the page content |
| Focus visibility | 3 px outline (blue in light mode, amber in dark mode) on every interactive element |
| Form labels | Every input has a visible `<label>`; hints and errors are linked with `aria-describedby`; `aria-invalid` on invalid fields; required fields marked with * plus `aria-required` |
| Screen readers | Landmarks (header, nav, main, aside); `aria-live` toasts and chat log; `aria-current` on the active nav link; `role="switch"` with `aria-checked`; icon-only buttons have descriptive labels ("Delete Honda City") |
| Navigation | Same sidebar everywhere; page titles update the browser tab (`document.title`); breadcrumbs/back links on detail pages |
| Error messages | Plain language, specific fix, icon + text + red border, summary alert, focus on the first error |
| Colour independence | Status labels, icons and borders accompany colours; charts have value labels and table views; forced-colours (Windows High Contrast) rules keep borders visible |
| Dark mode | Separate palette validated for contrast; follows the OS preference on first visit |
| Motion | "Reduce motion" setting plus `prefers-reduced-motion` support |

### 16.3 Ability-based design by impairment type
| Impairment | Support |
|---|---|
| Visual (low vision, colour blindness) | Contrast ≥ 4.5:1, text resize, dark mode, colour-independent status, screen-reader labels, voice read-out demo |
| Hearing | No information is audio-only; voice read-out is optional and every message is also visual |
| Motor | 44 px targets, full keyboard support, no time-critical actions (Undo toasts last 8 s and the action can also be redone manually), no drag-and-drop |
| Cognitive | Simple language, one primary action per area, step-free forms, recognition aids (lists, suggestions), consistent layout, relative dates, confirmation before destructive actions; single-key shortcuts can be turned off |

---

## 17. Usability testing plan (summary)

The complete materials are in **`Usability_Testing_Kit.md`**.

| Item | Plan |
|---|---|
| Objectives | Measure whether first-time users can complete the 7 core tasks effectively, efficiently and with satisfaction; find usability problems before final submission |
| Participants | 5–8 people matching the personas: vehicle owners or regular drivers aged 18–60 with mixed technical experience (include at least one less-experienced user) |
| Method | Moderated, in person, think-aloud; one participant at a time; laptop and phone |
| Tasks | T1 Log in · T2 Add a vehicle · T3 Find a vehicle's service history · T4 Record an expense · T5 Locate an upcoming reminder and mark it complete · T6 Find an open tyre workshop · T7 Ask the AI assistant about engine oil |
| Data collected | Completion, time, actions, errors, assistance needed, observations, post-task ease rating (1–5), SUS questionnaire, comments |
| Ethics | Informed consent; anonymous participant IDs; participants may stop at any time; only demo data is used |

## 18. UX metrics and SUS methodology

| Metric | Formula |
|---|---|
| Task completion rate | (tasks completed without help ÷ tasks attempted) × 100 % |
| Error rate | total errors ÷ total task attempts |
| Average completion time | sum of times for completed tasks ÷ number of completed tasks |
| Efficiency (actions) | mean clicks/actions per task, compared with the optimal path |
| Assistance rate | tasks needing help ÷ tasks attempted × 100 % |
| Average satisfaction | mean post-task ease rating (1–5) |

**SUS scoring** (10 statements, 1 = strongly disagree … 5 = strongly agree):
1. For **odd-numbered** statements (1, 3, 5, 7, 9): contribution = score − 1.
2. For **even-numbered** statements (2, 4, 6, 8, 10): contribution = 5 − score.
3. Add the ten contributions (range 0–40) and **multiply by 2.5** to get a score of 0–100.
4. Report the mean SUS across participants. A score of 68 is commonly cited as average.

*Illustrative example (not real data):* answers 4,2,4,2,4,2,4,2,4,2 give contributions 3,3,3,3,3,3,3,3,3,3 = 30, and 30 × 2.5 = **75**. The `/design` → "SUS calculator" page performs the same calculation (this example was used to check that it gives 75.0).

**Severity scale** for problems found: 0 = not a usability problem · 1 = cosmetic · 2 = minor · 3 = major · 4 = usability catastrophe.

---

## 19. Heuristic evaluation (expert review findings)

> These are **expert review findings by the project team**, based on Nielsen's heuristics, from inspecting the finished prototype. They are **not measured user findings**.

| # | Screen | Problem description | Affected user action | Violated heuristic | Severity | Recommended solution |
|---|---|---|---|---|---|---|
| H1 | Reminders / Dashboard | Reminder status uses only the due **date**. A "due at 70,000 km" reminder is not flagged when the odometer passes 70,000 km. | Noticing mileage-based maintenance | #1 Visibility of system status | 3 | Include mileage in the status calculation (due soon within 500 km; overdue when passed) |
| H2 | All delete actions | Undo is only available for 8 seconds in the toast. After that, deleted data cannot be recovered. | Recovering from an accidental delete | #3 User control and freedom | 2 | Add a "Recently deleted" area that keeps items for 30 days |
| H3 | Service record form | The form originally accepted a mileage lower than the vehicle's current odometer with no notice, which risks typos. | Logging a service | #5 Error prevention | 2 | Show a non-blocking warning (**implemented after this review**, see Section 20) |
| H4 | AI assistant | Keyword matching can misread questions. For example, "my car makes a noise" triggers the "my vehicle" summary instead of noise guidance. The fallback is generic. | Getting a relevant answer | #9 Help users recover from errors; #2 Match with real world | 2 | Add "Did you mean…?" follow-up chips and more symptom keywords; show which topic was matched |
| H5 | Provider details | "Request appointment" is saved only locally. The demo note explains this, but users may still assume the workshop was contacted. | Booking a service | #1 Visibility; #2 Match with real world | 2 | Rename to "Save appointment note" until a real booking service exists |
| H6 | Global | Single-key shortcuts are on by default and are discoverable only through "?" or the Help page. | Efficient navigation; speech-input users | #7 Flexibility; #10 Help | 1 | Show a one-time tip after login; consider turning them off by default |
| H7 | Forms (date fields) | Native date pickers may display the browser's locale format (e.g. mm/dd/yyyy) while the rest of the app shows "20 Dec 2026". | Entering dates | #4 Consistency and standards | 1 | Show the formatted date under the picker as a hint |
| H8 | Notification bell | Reminder alerts cannot be dismissed individually; the count stays until the reminder is completed. | Managing notifications | #3 User control and freedom | 1 | Allow "snooze for 1 day" per alert |
| H9 | Expenses chart | Column labels show amounts without "Rs" to save space (the currency is in the description and tooltip). | Reading the chart | #6 Recognition rather than recall | 1 | Add a y-axis unit label or use the short form "Rs 32k" |
| H10 | Service records / Expenses (mobile) | Long lists have no pagination, so the stacked cards become very long on phones. | Finding older records on mobile | #8 Aesthetic and minimalist design | 1 | Show 10 items with "Load more", or group by month |
| H11 | Profile | Email cannot be changed, and the reason ("prototype limitation") is shown only as a hint. | Updating account details | #3 User control | 1 | Provide an email-change flow with verification when a backend exists |

## 20. Proposed improvements

| # | Existing problem | Proposed design change | HCI principle | Expected effect | Metric to demonstrate improvement |
|---|---|---|---|---|---|
| I1 *(implemented)* | H3: lower mileage accepted silently | Non-blocking amber hint: "⚠ Lower than the current odometer (68,450 km). Please double-check…" | Error prevention (Nielsen #5, Shneiderman #5) | Fewer data-entry mistakes without blocking legitimate older records | Number of incorrect mileage entries per test session; error rate on T3-type tasks |
| I2 | H1: mileage reminders not flagged | Status = "Due soon" within 500 km of due mileage, "Overdue" when passed; show "1,200 km left" | Visibility of system status | Mileage-based tasks noticed as reliably as date-based ones | % of participants who identify a mileage-due reminder in a test task |
| I3 | H2: Undo disappears after 8 s | "Recently deleted" page with Restore, items kept 30 days | User control and freedom; easy reversal | Users recover from mistakes without stress | Recovery success rate in a task "restore a deleted expense"; time to recover |
| I4 | H4: assistant misreads questions | Show "I understood this as: Brakes. Not right? [Battery] [Noise] [Warning lights]" chips | Recognition rather than recall; error recovery | Fewer irrelevant answers; faster reach to the right topic | Number of re-phrased questions per T7 attempt; T7 post-task ease rating |
| I5 | H6: shortcuts hidden | A one-time dismissible tip "Press ? to see keyboard shortcuts" | Help and documentation; flexibility | More frequent users discover shortcuts | % of returning users who use a shortcut (observation) |

## 21. Limitations

- **No real usability testing has been done yet.** The testing kit is ready but contains no participant data.
- **Frontend only.** Authentication, roles and passwords are simulated in the browser. Passwords are stored in plain text in LocalStorage, which is acceptable only for a demo.
- **Data is per browser.** It is not shared across devices, and clearing browser data removes it.
- **The AI assistant is rule-based**, not a language model. Its coverage is limited to prepared topics.
- **Service providers, ratings and phone numbers are fictional.** Appointment requests, password resets and email summaries are not sent anywhere.
- **Fonts load from Google Fonts.** Offline, the app falls back to system fonts.
- **Accessibility has been designed and checked by the team** (contrast calculation, keyboard walkthrough, automated browser tests). It has **not** been audited with assistive-technology users or a full screen-reader test across all browsers.
- **Excluded by scope:** Lab 11's 2D/3D interactive tasks and Lab 12's modelling and rendering experiments.

## 22. Conclusion

AutoCare Hub shows how HCI methods shape a practical product:
- **PACT, personas and scenarios** identified two very different owners: an organised owner who wants records and reports, and a busy owner who must never miss maintenance. They also identified a careful administrator.
- **Requirements and HTA** turned their needs into concrete, testable tasks.
- **Wireframes, medium-fidelity layouts and a documented choice between two dashboard alternatives** led to a high-fidelity prototype where status is visible, actions are reversible, errors are prevented and explained, and every module follows the same patterns.
- **Accessibility was built in, not added later:** calculated contrast in two themes, full keyboard support, large targets, text resizing, and status that never relies on colour alone.

The project's next step is to run the prepared usability test with real participants, calculate task metrics and SUS scores, and use those measured findings to prioritise the improvements proposed in Section 20.
