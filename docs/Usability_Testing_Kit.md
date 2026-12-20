# AutoCare Hub — Usability Testing Kit

Ready-to-use materials for the Lab 13 usability evaluation.
**Status: no participants have been tested yet. All tables are blank on purpose.** Fill them in only with real observations.

---

## 1. Test objectives
1. Check whether first-time users can complete the core AutoCare Hub tasks **without help** (effectiveness).
2. Measure **time and number of actions** per task (efficiency).
3. Measure **satisfaction** with post-task ratings and the System Usability Scale (SUS).
4. Identify usability problems, rate their severity (0–4) and decide on design changes.

## 2. Participant profile
- 5–8 participants, aged 18–60.
- Owns a vehicle, or drives regularly.
- Mixed technical experience: include at least one person who rarely uses web apps.
- Has not seen AutoCare Hub before. Team members are not participants.
- Record only an anonymous ID (P1, P2, …), an age range and a self-rated tech experience (1–5).

## 3. Setup checklist (before each session)
- [ ] Run `npm run dev` and open the app in Chrome or Edge.
- [ ] **Settings → Reset demo data** so every participant starts from the same state.
- [ ] Log out. Close the browser's other tabs.
- [ ] Prepare a stopwatch, this sheet (printed or digital) and the consent form.
- [ ] Decide on the device: laptop for P1–P4, phone (or browser mobile view) for P5 onward.

## 4. Moderator script (read aloud)
> "Thank you for helping us. We are testing the **website**, not you, so there are no wrong answers. Please think aloud: tell us what you are looking for and what you expect to happen. I will give you a few tasks one at a time. I can't help during a task, but you can say 'I give up' at any point. The session takes about 20 minutes. Your name will not be recorded. You may stop at any time. Is it OK to continue?"

## 5. Consent (tick before starting)
- [ ] The participant understands the purpose and that the data is anonymous.
- [ ] The participant agrees to be observed and to have notes taken.
- [ ] The participant knows they can stop at any time.

## 6. Test tasks

Give each task on a separate card. **Success criteria** and the **optimal path** are for the observer only.

| ID | Task given to participant | Success criteria | Optimal path (actions) |
|---|---|---|---|
| T1 | "Log in to AutoCare Hub. Your email is demo@autocarehub.pk and your password is Demo@123." | Dashboard is shown | Log in link → email → password → Log in (≈ 4) |
| T2 | "You bought a 2022 Honda City, registration ABC-123, petrol, 12,000 km. Add it to your account." | The vehicle card appears in the list | Vehicles → Add vehicle → 6 fields → Add vehicle (≈ 9) |
| T3 | "Find out when the Toyota Corolla's brakes were last serviced and how much it cost." | States the date and Rs 12,500 | Service records → filter/search "brake" → read (≈ 3) |
| T4 | "You just spent Rs 5,000 on fuel for the Suzuki Cultus. Record it." | The expense appears in Transactions | Expenses → Add expense → vehicle, category, amount → save (≈ 6) |
| T5 | "Is any maintenance overdue? If so, mark it as done." | The overdue reminder moves to Completed | Dashboard banner → View overdue → Mark as completed (≈ 2–3) |
| T6 | "Find a workshop that can fix tyres and is open now. Get its phone number." | Opens the correct provider details or reads the number | Service providers → Tyres chip → (Open now) → View details (≈ 3–4) |
| T7 | "Ask the assistant how often you should change your engine oil." | An answer about the oil interval is shown | AI assistant → suggested question or typed question (≈ 2) |

After each task, ask: **"How easy or difficult was this task?"** (1 = very difficult … 5 = very easy).

## 7. Observation sheet (one row per participant per task)

Errors = wrong clicks/paths that the participant had to undo, or invalid submissions.
Assistance = any hint from the moderator (the task then counts as "completed with help").

| User ID | Task | Completed? (Y / Y-help / N) | Time (s) | Clicks / actions | Errors | Assistance required | Ease (1–5) | Observations (quotes, hesitations, paths) |
|---|---|---|---|---|---|---|---|---|
| P1 | T1 | | | | | | | |
| P1 | T2 | | | | | | | |
| P1 | T3 | | | | | | | |
| P1 | T4 | | | | | | | |
| P1 | T5 | | | | | | | |
| P1 | T6 | | | | | | | |
| P1 | T7 | | | | | | | |
| P2 | T1 | | | | | | | |
| P2 | T2 | | | | | | | |
| P2 | T3 | | | | | | | |
| P2 | T4 | | | | | | | |
| P2 | T5 | | | | | | | |
| P2 | T6 | | | | | | | |
| P2 | T7 | | | | | | | |

*(Copy the block for P3–P8.)*

## 8. Post-test questionnaire

**Background**
1. Age range: ☐ 18–24 ☐ 25–34 ☐ 35–44 ☐ 45–60
2. How comfortable are you with websites and apps? (1 = not at all … 5 = very)
3. How do you currently keep track of vehicle maintenance? ☐ Memory ☐ Paper/booklet ☐ Phone notes/calendar ☐ Spreadsheet ☐ Other

**System Usability Scale (SUS)**
Circle one number: 1 = Strongly disagree, 5 = Strongly agree.

| # | Statement | 1 | 2 | 3 | 4 | 5 |
|---|---|---|---|---|---|---|
| 1 | I think that I would like to use this system frequently. | ☐ | ☐ | ☐ | ☐ | ☐ |
| 2 | I found the system unnecessarily complex. | ☐ | ☐ | ☐ | ☐ | ☐ |
| 3 | I thought the system was easy to use. | ☐ | ☐ | ☐ | ☐ | ☐ |
| 4 | I think that I would need the support of a technical person to be able to use this system. | ☐ | ☐ | ☐ | ☐ | ☐ |
| 5 | I found the various functions in this system were well integrated. | ☐ | ☐ | ☐ | ☐ | ☐ |
| 6 | I thought there was too much inconsistency in this system. | ☐ | ☐ | ☐ | ☐ | ☐ |
| 7 | I would imagine that most people would learn to use this system very quickly. | ☐ | ☐ | ☐ | ☐ | ☐ |
| 8 | I found the system very cumbersome to use. | ☐ | ☐ | ☐ | ☐ | ☐ |
| 9 | I felt very confident using the system. | ☐ | ☐ | ☐ | ☐ | ☐ |
| 10 | I needed to learn a lot of things before I could get going with this system. | ☐ | ☐ | ☐ | ☐ | ☐ |

**Open questions**
1. What did you like most about AutoCare Hub?
2. What was the most confusing or frustrating part?
3. Was any text too small, too low-contrast or hard to read?
4. What one thing would you change?
5. Would you use this to manage your own vehicle? Why or why not?

## 9. SUS scoring sheet

For each participant:
- Odd statements (1, 3, 5, 7, 9): **contribution = score − 1**
- Even statements (2, 4, 6, 8, 10): **contribution = 5 − score**
- **SUS = (sum of the 10 contributions) × 2.5** (range 0–100)

| User ID | Q1 | Q2 | Q3 | Q4 | Q5 | Q6 | Q7 | Q8 | Q9 | Q10 | Sum of contributions | SUS (× 2.5) |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| P1 | | | | | | | | | | | | |
| P2 | | | | | | | | | | | | |
| P3 | | | | | | | | | | | | |
| P4 | | | | | | | | | | | | |
| P5 | | | | | | | | | | | | |
| **Mean** | | | | | | | | | | | | |

*Illustrative example only (not a real participant):* raw answers 4, 2, 4, 2, 4, 2, 4, 2, 4, 2 → each contribution = 3 → sum 30 → SUS = 75.
The `/design` page has a **SUS calculator** for checking your arithmetic.

## 10. Metrics formulas

| Metric | Formula |
|---|---|
| Task completion rate | completed without help ÷ attempts × 100 % |
| Completion rate incl. assisted | (completed + completed with help) ÷ attempts × 100 % |
| Error rate | total errors ÷ total attempts |
| Average time on task | Σ time of successful attempts ÷ number of successful attempts |
| Efficiency ratio | optimal actions ÷ observed actions (1.0 = perfect) |
| Average ease (satisfaction) | Σ ease ratings ÷ number of ratings |
| Mean SUS | Σ SUS ÷ participants |

## 11. Severity scale for problems found

| Rating | Meaning | Typical action |
|---|---|---|
| 0 | Not a usability problem | None |
| 1 | Cosmetic problem | Fix if time allows |
| 2 | Minor problem | Low priority fix |
| 3 | Major problem | High priority — fix before release |
| 4 | Usability catastrophe | Must fix immediately |

Consider **frequency** (how many participants hit it), **impact** (how hard it was to overcome) and **persistence** (does it recur).

## 12. Usability evaluation report template

**1. Summary**
- Dates, number of participants, devices used.
- Overall: completion rate __ %, mean SUS __, most serious issue: __.

**2. Results per task**

| Task | Completion (no help) | Completion (incl. help) | Avg time (s) | Avg actions (optimal) | Errors / attempt | Avg ease (1–5) |
|---|---|---|---|---|---|---|
| T1 | | | | ( 4 ) | | |
| T2 | | | | ( 9 ) | | |
| T3 | | | | ( 3 ) | | |
| T4 | | | | ( 6 ) | | |
| T5 | | | | ( 3 ) | | |
| T6 | | | | ( 4 ) | | |
| T7 | | | | ( 2 ) | | |
| **Overall** | | | | | | |

**3. SUS:** mean __, minimum __, maximum __ (compared with the commonly cited average of 68).

**4. Common usability issues**

| # | Issue | Task(s) | Participants affected (n / N) | Heuristic | Severity (0–4) | Evidence (quote / observation) |
|---|---|---|---|---|---|---|
| 1 | | | | | | |
| 2 | | | | | | |
| 3 | | | | | | |

**5. Recommendations** (link each to an issue and to a metric to re-test)

| Issue # | Recommended change | Expected improvement | Metric to re-test |
|---|---|---|---|
| | | | |

**6. Compare with the expert review:** which problems predicted in `HCI_Documentation.md` Section 19 were confirmed, which were not, and which new problems appeared?
