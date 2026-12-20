# AutoCare Hub — Vehicle Maintenance and Service Management Platform

**HCI & Computer Graphics semester project · Institute of Space Technology (IST), Islamabad**
Department of Computing · 5th Semester · Section CS-05-A · **Team AutoSync**

| Name | Registration No. | Role | Modules |
|---|---|---|---|
| Mudasir Ahmed | 240201031 | Team Lead | 1. User Authentication & Profile Management · 2. Vehicle Management · 3. Admin Panel & Management |
| M. Hamza Tariq | 240201055 | Team Member | 4. Maintenance & Service Records · 5. Expense Tracking & Reports · 6. Maintenance Reminders & Dashboard |
| Hassan Ali | 240201075 | Team Member | 7. Service Provider Directory · 8. AI Vehicle Care Assistant |

---

## 1. Overview

AutoCare Hub is a web-based platform that helps vehicle owners keep track of their vehicles, service history, maintenance expenses and upcoming maintenance. It also includes a directory of service providers and an informational AI vehicle-care assistant.

This repository contains the **interactive high-fidelity frontend prototype** built for the HCI course. It shows how HCI principles (user-centred design, usability heuristics, accessibility and responsive design) were applied to a real product. It is a **frontend-only** prototype: there is no server, database or real AI service.

## 2. Objectives

- Apply user-centred design (PACT, personas, scenarios, task analysis) to AutoCare Hub.
- Show the design progression from low-fidelity wireframes to a high-fidelity interactive prototype.
- Implement Nielsen's heuristics, Shneiderman's golden rules and Norman's interaction principles in a working interface.
- Meet accessibility goals: 4.5:1 text contrast, keyboard access, visible focus, labelled forms, large touch targets, dark mode and text resizing.
- Provide ready-to-use usability testing materials (tasks, observation sheet, SUS questionnaire).

## 3. Technology stack

| Purpose | Technology |
|---|---|
| UI library | React 19 |
| Build tool / dev server | Vite |
| Language | JavaScript (JSX), HTML5, CSS3 |
| Routing | React Router |
| Icons | Lucide React (one consistent line-icon set) |
| Data persistence | Browser LocalStorage |
| Charts | Plain HTML + CSS (no chart library) |
| Voice demo | Browser Web Speech API (built in, free) |

## 4. Features (all eight modules)

| Module | What you can do in the prototype |
|---|---|
| 1. Authentication & profile | Sign up with live validation, log in/out (with "remember me"), simulated forgot-password, edit profile, upload a profile photo, change password |
| 2. Vehicle management | Add, edit, delete (with confirmation + Undo), search and filter vehicles, view vehicle details, optional photo, automatic health status |
| 3. Admin panel | Separate admin role: platform statistics, user management (suspend/activate), vehicle overview, service provider CRUD, activity log, system information, reset demo data |
| 4. Service records | Add/edit/delete records, search, filter by vehicle/type, sort, optionally add the cost to expenses automatically |
| 5. Expenses & reports | Add/edit/delete expenses, filters, summary figures, monthly/category/vehicle charts (each with a table view), CSV report download |
| 6. Reminders & dashboard | Upcoming/overdue/completed tabs, mark complete (with Undo), add/edit/delete, dashboard with alerts, summary cards, quick actions and notifications |
| 7. Service provider directory | Search, category chips, "open now" and "saved" filters, ratings (sample data), details dialog, copy phone number, demo appointment request |
| 8. AI vehicle care assistant | Chat interface, suggested questions, typing indicator, personalised answers from your own data, warning-lights guide, clear conversation |

Also included:
- **Settings:** dark mode, text size (100% / 112% / 125%), reduce motion, notification preferences, voice assistance demo, keyboard shortcuts toggle.
- **Help page:** FAQ and keyboard shortcuts.
- **Design process page (`/design`):** low-fidelity wireframes, medium-fidelity layouts, two dashboard design alternatives with the chosen design, and a SUS score calculator.

## 5. Folder structure

```text
AutoCareHub-HCI/
├── public/favicon.svg            Vector logo (SVG scales sharply at any size)
├── src/
│   ├── components/               Reusable UI parts
│   │   ├── AppLayout.jsx         Logged-in shell: sidebar, top bar, notifications, mobile tab bar, shortcuts
│   │   ├── AuthLayout.jsx        Shared layout for Login and Signup
│   │   ├── Charts.jsx            Column and bar charts with a table view
│   │   ├── Footer.jsx / Navbar.jsx  Public page header and footer
│   │   ├── FormInput.jsx         Labelled inputs, password field, checkbox, form error summary
│   │   ├── Modal.jsx             Accessible dialog + confirmation dialog
│   │   ├── Sidebar.jsx           Main navigation (with shortcut keys)
│   │   ├── StatCard.jsx          Summary number card
│   │   ├── Toast.jsx             Feedback messages with optional Undo
│   │   └── UI.jsx                Logo, PageHeader, Badge, EmptyState, Switch, Tabs, Avatar
│   ├── context/AppContext.jsx    All app data + actions (add/edit/delete), saved to LocalStorage
│   ├── data/mockData.js          Fictional sample data and option lists
│   ├── hooks/useForm.js          Shared form logic (validation, errors, focus first error)
│   ├── pages/                    One file per screen (14 screens + Help, Design process, 404)
│   ├── styles/global.css         Design system: tokens, components, responsive rules
│   ├── utils/                    aiAssistant, format, maintenance, speech, storage, validation
│   ├── App.jsx                   Routes and role-based route guards
│   └── main.jsx                  Entry point
├── docs/
│   ├── HCI_Documentation.md      Full HCI analysis (22 sections)
│   ├── Usability_Testing_Kit.md  Test plan, tasks, observation sheet, SUS questionnaire, report template
│   ├── Screenshot_Checklist.md   Evidence checklist
│   └── screenshots/              Screenshots taken from the running prototype
├── index.html
├── package.json
└── vite.config.js
```

## 6. Installation and running (beginner-friendly)

1. Install **Node.js** (version 20 or newer) from <https://nodejs.org>.
2. Open a terminal in the `AutoCareHub-HCI` folder.
3. Install the packages (needed only once):
   ```bash
   npm install
   ```
4. Start the development server:
   ```bash
   npm run dev
   ```
5. Open the address shown in the terminal (usually <http://localhost:5173>) in Chrome, Edge or Firefox.

Optional production build:
```bash
npm run build      # creates the dist/ folder
npm run preview    # serves the built version at http://localhost:4173
```

## 7. Demo accounts

The login page has one-click buttons that fill these in.

| Role | Email | Password |
|---|---|---|
| Vehicle owner | `demo@autocarehub.pk` | `Demo@123` |
| Administrator | `admin@autocarehub.pk` | `Admin@123` |

You can also create your own account on the Signup page. To start a demonstration from a clean state, use **Settings → Reset demo data** (or **Admin → System → Reset demo data**).

## 8. Frontend-only limitations and simulated features

| Feature | How it works in this prototype |
|---|---|
| Login / signup | Accounts are checked in the browser. Passwords are kept in LocalStorage in plain text. **This is not secure and is for demonstration only.** Do not use real passwords. |
| Data storage | Everything is saved in this browser's LocalStorage. Another browser or computer will not see the same data. Clearing browser data removes changes. |
| Roles | The admin role is checked in the browser only. A real system would enforce it on a server. |
| Forgot password | Shows a confirmation message, but **no email is sent**. |
| Email summary setting | Saved as a preference only; no emails are sent. |
| AI assistant | **Rule-based simulated answers** (keyword matching), with no AI API. Answers are general information and say clearly that they do not replace a professional inspection. |
| Service providers | **All providers, addresses, phone numbers and ratings are fictional sample data.** "Request appointment" is only saved in your notifications; **no provider is contacted**. |
| Voice assistance | Uses the browser's built-in speech synthesis to read messages aloud. It does nothing if the browser does not support it. |
| Sample records | Sample dates are generated relative to today, so the reminders always show a realistic mix of overdue, due-soon and upcoming items. |

## 9. Scope note

As instructed, this project does **not** include the Lab 11 2D/3D interactive graphics tasks or any of the Lab 12 modelling and rendering experiments (curves, NURBS, meshes, shading, lighting, 3D rendering). Computer-graphics content is limited to UI-relevant concepts: colour theory, contrast, typography, visual hierarchy, vector vs raster assets, alignment, spacing and consistent icons.
