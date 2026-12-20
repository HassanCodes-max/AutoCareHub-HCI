// =============================================================================
// Design Process page — evidence of the HCI design progression (Lab 08):
//   1. Low-fidelity wireframes (grayscale boxes, structure only)
//   2. Medium-fidelity layouts (real labels, spacing and typography, no colour)
//   3. Design alternatives for the dashboard (A vs B) and the chosen design
//   4. A SUS score calculator for the usability evaluation (Lab 13)
// The high-fidelity prototype is the application itself.
// =============================================================================

import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Calculator, Layers, LayoutTemplate, PenTool, Scale, Sparkles } from 'lucide-react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import { TabPanel, Tabs } from '../components/UI';

const TABS = [
  { id: 'low', label: 'Low fidelity', icon: PenTool },
  { id: 'mid', label: 'Medium fidelity', icon: Layers },
  { id: 'alt', label: 'Design alternatives', icon: Scale },
  { id: 'high', label: 'High fidelity', icon: Sparkles },
  { id: 'sus', label: 'SUS calculator', icon: Calculator },
];

export default function DesignProcess() {
  const [tab, setTab] = useState('low');
  useEffect(() => {
    document.title = 'Design process · AutoCare Hub';
  }, []);
  return (
    <>
      <Navbar />
      <main id="main-content" tabIndex={-1} className="container design-page">
        <header className="page-header">
          <div>
            <h1 className="page-title"><LayoutTemplate size={26} aria-hidden="true" /> Design process</h1>
            <p className="page-description">
              How AutoCare Hub progressed from grayscale wireframes to the interactive high-fidelity prototype.
            </p>
          </div>
        </header>
        <Tabs tabs={TABS} active={tab} onChange={setTab} label="Design stages" />
        <TabPanel id={tab}>
          {tab === 'low' && <LowFidelity />}
          {tab === 'mid' && <MediumFidelity />}
          {tab === 'alt' && <Alternatives />}
          {tab === 'high' && <HighFidelity />}
          {tab === 'sus' && <SusCalculator />}
        </TabPanel>
      </main>
      <Footer />
    </>
  );
}

// ---- Wireframe primitives ---------------------------------------------------------

/** A grey placeholder box. `x` draws the classic "image here" cross. */
function Box({ label, className = '', x = false, style }) {
  return (
    <div className={`wf-box${x ? ' wf-x' : ''} ${className}`} style={style}>
      {label && <span className="wf-label">{label}</span>}
    </div>
  );
}

function Lines({ count = 3, short = false }) {
  return (
    <div className="wf-lines">
      {Array.from({ length: count }, (_, i) => <span key={i} className={short && i === count - 1 ? 'wf-line-short' : ''} />)}
    </div>
  );
}

function Frame({ title, note, mobile = false, children }) {
  return (
    <figure className="wf-figure">
      <div className={`wf-frame${mobile ? ' wf-frame-mobile' : ''}`} role="img" aria-label={`Wireframe: ${title}`}>
        {children}
      </div>
      <figcaption>
        <strong>{title}</strong>
        {note && <span>{note}</span>}
      </figcaption>
    </figure>
  );
}

function SidebarWire() {
  return (
    <div className="wf-sidebar">
      <Box label="Logo" className="wf-h-sm" />
      {Array.from({ length: 7 }, (_, i) => <Box key={i} className="wf-nav" />)}
    </div>
  );
}

// ---- 1. Low fidelity ---------------------------------------------------------------

function LowFidelity() {
  return (
    <section className="stack">
      <p className="lead-sm">
        Low-fidelity wireframes decide <strong>structure and content priority only</strong>: where navigation sits,
        what appears first, and how screens are grouped. No colour, images or real text are used, so the team
        could change layouts quickly during discussion.
      </p>
      <div className="wf-grid">
        <Frame title="Login" note="Brand panel left, single-column form right. Demo-account helper below the form.">
          <div className="wf-cols-2">
            <Box label="Brand / benefits" x className="wf-tall" />
            <div className="wf-stack">
              <Box label="Title" className="wf-h-sm" />
              <Box label="Email" />
              <Box label="Password" />
              <div className="wf-row"><Box label="Remember" /><Box label="Forgot?" /></div>
              <Box label="LOG IN" className="wf-btn" />
              <Box label="Sign-up link" className="wf-h-sm" />
            </div>
          </div>
        </Frame>

        <Frame title="Dashboard (desktop)" note="Persistent sidebar; overdue alert at the top; 4 summary cards; two side-by-side panels.">
          <div className="wf-app">
            <SidebarWire />
            <div className="wf-stack">
              <Box label="Top bar" className="wf-h-sm" />
              <Box label="Overdue alert" className="wf-h-sm" />
              <div className="wf-row">{['Stat', 'Stat', 'Stat', 'Stat'].map((s, i) => <Box key={i} label={s} />)}</div>
              <Box label="Quick actions" className="wf-h-sm" />
              <div className="wf-row"><Box label="Reminders" className="wf-tall" /><Box label="Recent services" className="wf-tall" /></div>
            </div>
          </div>
        </Frame>

        <Frame title="Vehicles list" note="Search + filter bar; card grid with photo placeholder and three actions per card.">
          <div className="wf-app">
            <SidebarWire />
            <div className="wf-stack">
              <div className="wf-row"><Box label="Page title" /><Box label="+ Add" className="wf-btn wf-narrow" /></div>
              <Box label="Search | Filter" className="wf-h-sm" />
              <div className="wf-row">
                {[1, 2, 3].map((i) => (
                  <div key={i} className="wf-stack wf-card">
                    <Box x className="wf-img" />
                    <Lines count={3} short />
                    <Box label="Actions" className="wf-h-sm" />
                  </div>
                ))}
              </div>
            </div>
          </div>
        </Frame>

        <Frame title="AI assistant" note="Disclaimer first; chat area with suggestions; warning-light guide in a side column.">
          <div className="wf-app">
            <SidebarWire />
            <div className="wf-stack">
              <Box label="Disclaimer" className="wf-h-sm" />
              <div className="wf-cols-main">
                <div className="wf-stack wf-card">
                  <Box label="Bot message" className="wf-bubble" />
                  <Box label="User message" className="wf-bubble wf-bubble-right" />
                  <Box label="Bot message" className="wf-bubble" />
                  <div className="wf-row"><Box label="Type a question" /><Box label="Send" className="wf-btn wf-narrow" /></div>
                </div>
                <Box label="Warning lights" className="wf-tall" />
              </div>
            </div>
          </div>
        </Frame>

        <Frame title="Dashboard (mobile)" note="Sidebar becomes a menu; stats in 2 × 2 grid; bottom tab bar for thumb reach." mobile>
          <div className="wf-stack">
            <div className="wf-row"><Box label="☰" className="wf-narrow" /><Box label="Logo" /><Box label="🔔" className="wf-narrow" /></div>
            <Box label="Overdue alert" className="wf-h-sm" />
            <div className="wf-row"><Box label="Stat" /><Box label="Stat" /></div>
            <div className="wf-row"><Box label="Stat" /><Box label="Stat" /></div>
            <Box label="Reminders list" className="wf-tall" />
            <div className="wf-row wf-tabbar">{[1, 2, 3, 4, 5].map((i) => <Box key={i} className="wf-nav" />)}</div>
          </div>
        </Frame>
      </div>
    </section>
  );
}

// ---- 2. Medium fidelity ------------------------------------------------------------

function MediumFidelity() {
  return (
    <section className="stack">
      <p className="lead-sm">
        Medium-fidelity layouts add <strong>real labels, realistic spacing and the type scale</strong>, but stay grayscale
        so that feedback focuses on content and flow rather than colour. These were used to check wording
        (e.g. “Service records” instead of “Logs”) and the order of form fields.
      </p>
      <div className="wf-grid wf-grid-2">
        <Frame title="Dashboard — medium fidelity" note="Real headings and numbers; status shown with text labels before colour was added.">
          <div className="mf">
            <div className="mf-top"><strong>AutoCare Hub</strong><span>Hello, Ayesha · 🔔 3</span></div>
            <div className="mf-body">
              <div className="mf-side">
                {['Dashboard', 'Vehicles', 'Service records', 'Expenses', 'Reminders', 'Service providers', 'AI assistant'].map((n, i) => (
                  <span key={n} className={i === 0 ? 'mf-active' : ''}>{n}</span>
                ))}
              </div>
              <div className="mf-main">
                <h3>Welcome back, Ayesha</h3>
                <div className="mf-alert">⚠ 1 maintenance task is overdue — Token tax (Corolla) <u>View</u></div>
                <div className="mf-stats">
                  <div><small>Vehicles</small><b>2</b></div>
                  <div><small>Due in 30 days</small><b>3</b></div>
                  <div><small>This month</small><b>Rs 23,000</b></div>
                  <div><small>Total</small><b>Rs 1.9 lakh</b></div>
                </div>
                <div className="mf-panels">
                  <div><h4>Upcoming maintenance</h4><p>Tyre rotation — in 5 days <em>[Due soon]</em></p><p>Oil change — in 14 days <em>[Upcoming]</em></p></div>
                  <div><h4>Recent services</h4><p>Oil change · Rs 8,500</p><p>Brake service · Rs 12,500</p></div>
                </div>
              </div>
            </div>
          </div>
        </Frame>

        <Frame title="Add vehicle form — medium fidelity" note="Two-column grid on desktop; required fields marked; hints under tricky fields.">
          <div className="mf mf-form">
            <h3>Add a vehicle</h3>
            <small>Fields marked * are required.</small>
            <div className="mf-fields">
              {[
                ['Make *', 'Select make ▾'],
                ['Model *', 'e.g. Corolla Altis'],
                ['Year *', 'e.g. 2019'],
                ['Registration number *', 'e.g. LEA-1234'],
                ['Fuel type *', 'Select fuel type ▾'],
                ['Current mileage (km) *', 'e.g. 45000'],
              ].map(([label, ph]) => (
                <label key={label}><span>{label}</span><span className="mf-input">{ph}</span></label>
              ))}
            </div>
            <div className="mf-actions"><span className="mf-btn-2">Cancel</span><span className="mf-btn">Add vehicle</span></div>
          </div>
        </Frame>
      </div>
    </section>
  );
}

// ---- 3. Design alternatives --------------------------------------------------------

function Alternatives() {
  return (
    <section className="stack">
      <p className="lead-sm">
        Two layouts were designed for the <strong>User Dashboard</strong>. Both serve the same goal — <em>“see what needs
        attention for my vehicles and act on it”</em> — contain the same information (alerts, 4 summary figures,
        reminders, recent services, vehicles, quick actions) and offer the same functions.
      </p>
      <div className="wf-grid wf-grid-2">
        <Frame title="Alternative A — Sidebar + card grid (chosen)" note="Navigation always visible on the left; summary cards in a row; panels side by side.">
          <div className="wf-app">
            <SidebarWire />
            <div className="wf-stack">
              <Box label="Overdue alert" className="wf-h-sm" />
              <div className="wf-row">{[1, 2, 3, 4].map((i) => <Box key={i} label="Stat" />)}</div>
              <Box label="Quick actions" className="wf-h-sm" />
              <div className="wf-row"><Box label="Reminders" className="wf-tall" /><Box label="Recent services" className="wf-tall" /></div>
              <Box label="Vehicle overview" className="wf-h-sm" />
            </div>
          </div>
        </Frame>
        <Frame title="Alternative B — Top tabs + single activity feed" note="Navigation as tabs across the top; one chronological feed mixing reminders, services and expenses.">
          <div className="wf-stack">
            <div className="wf-row">{['Home', 'Vehicles', 'Records', 'Money', 'More'].map((t) => <Box key={t} label={t} />)}</div>
            <div className="wf-row"><Box label="Vehicle switcher ▾" /><Box label="Quick add +" className="wf-btn wf-narrow" /></div>
            <Box label="Summary strip (4 numbers)" className="wf-h-sm" />
            {['Feed: overdue token tax', 'Feed: oil change Rs 8,500', 'Feed: tyre rotation due', 'Feed: fuel Rs 11,000', 'Feed: brake service'].map((f) => (
              <Box key={f} label={f} className="wf-h-sm" />
            ))}
          </div>
        </Frame>
      </div>

      <div className="card table-card">
        <table className="table">
          <caption className="table-caption">Comparison of the two dashboard alternatives</caption>
          <thead>
            <tr><th scope="col">Criterion</th><th scope="col">A — Sidebar + cards</th><th scope="col">B — Tabs + feed</th></tr>
          </thead>
          <tbody>
            <tr><th scope="row">Visibility of system status</th><td>Overdue alert and 4 figures visible without scrolling</td><td>Status mixed into feed; overdue items can scroll out of view</td></tr>
            <tr><th scope="row">Recognition vs recall</th><td>All 7 modules always visible in the sidebar</td><td>Only 4 tabs + “More”; other modules hidden</td></tr>
            <tr><th scope="row">Scanning / visual hierarchy</th><td>Grouped panels by type (reminders vs services)</td><td>Single list is simple but types must be read one by one</td></tr>
            <tr><th scope="row">Mobile fit</th><td>Needs adaptation (sidebar → menu + bottom tab bar)</td><td>Naturally mobile-friendly</td></tr>
            <tr><th scope="row">Learnability</th><td>Familiar admin-dashboard pattern</td><td>Familiar social-feed pattern</td></tr>
            <tr><th scope="row">Scalability</th><td>New modules add one sidebar item</td><td>Tab bar runs out of space</td></tr>
          </tbody>
        </table>
      </div>

      <div className="card prose">
        <h2 className="card-title">Decision: Alternative A</h2>
        <p>
          Alternative A was chosen because the dashboard’s main job is <strong>visibility of system status</strong> (Nielsen #1):
          vehicle owners — especially the “busy owner” persona — must see overdue and due-soon items immediately. A keeps the
          alert and summary figures above the fold and groups information by type, which supports quick scanning and
          <strong> recognition rather than recall</strong> (Nielsen #6) because all modules stay visible in the sidebar.
        </p>
        <p>
          B’s strength — mobile friendliness — was <strong>incorporated into A</strong>: on small screens the sidebar collapses into a
          menu and a bottom tab bar gives thumb-reachable access to the four most frequent destinations (Lab 09 mobile adaptation).
        </p>
      </div>
    </section>
  );
}

// ---- 4. High fidelity --------------------------------------------------------------

function HighFidelity() {
  const screens = [
    ['/', 'Landing page'], ['/login', 'Login'], ['/signup', 'Signup'], ['/dashboard', 'User dashboard'],
    ['/vehicles', 'Vehicle management'], ['/services', 'Service records'], ['/expenses', 'Expenses & reports'],
    ['/reminders', 'Maintenance reminders'], ['/providers', 'Service provider directory'], ['/assistant', 'AI assistant'],
    ['/profile', 'Profile'], ['/settings', 'Settings'], ['/admin', 'Admin dashboard (admin account)'],
  ];
  return (
    <section className="stack">
      <p className="lead-sm">
        The high-fidelity prototype is the working application itself: final colours, typography, icons, responsive
        layouts, validation and feedback states. Log in with the demo account to explore each screen.
      </p>
      <div className="card">
        <h2 className="card-title">Design system summary</h2>
        <div className="swatches">
          {[
            ['Primary — Deep navy', 'var(--color-primary)'],
            ['Accent — Teal', 'var(--color-accent)'],
            ['Success — Green', 'var(--color-success)'],
            ['Warning — Amber', 'var(--color-warning)'],
            ['Error — Red', 'var(--color-danger)'],
            ['Background', 'var(--color-bg)'],
          ].map(([name, color]) => (
            <div key={name} className="swatch"><span style={{ background: color }} aria-hidden="true" />{name}</div>
          ))}
        </div>
        <p className="small muted">Typography: Poppins (headings) and Inter (body). Spacing on a 4 px scale. Icons: Lucide (one consistent line-icon set).</p>
      </div>
      <ul className="screen-links">
        {screens.map(([to, label]) => <li key={to}><Link to={to} className="btn btn-secondary">{label}</Link></li>)}
      </ul>
    </section>
  );
}

// ---- 5. SUS calculator -------------------------------------------------------------

const SUS_STATEMENTS = [
  'I think that I would like to use this system frequently.',
  'I found the system unnecessarily complex.',
  'I thought the system was easy to use.',
  'I think that I would need the support of a technical person to be able to use this system.',
  'I found the various functions in this system were well integrated.',
  'I thought there was too much inconsistency in this system.',
  'I would imagine that most people would learn to use this system very quickly.',
  'I found the system very cumbersome to use.',
  'I felt very confident using the system.',
  'I needed to learn a lot of things before I could get going with this system.',
];

/** Standard SUS scoring: odd = score − 1, even = 5 − score, sum × 2.5. */
export function calculateSus(answers) {
  const total = answers.reduce((sum, score, index) => sum + (index % 2 === 0 ? score - 1 : 5 - score), 0);
  return total * 2.5;
}

function SusCalculator() {
  const [answers, setAnswers] = useState(Array(10).fill(null));
  const complete = answers.every((a) => a !== null);
  const score = complete ? calculateSus(answers) : null;

  return (
    <section className="stack">
      <p className="lead-sm">
        Enter one participant’s answers (1 = strongly disagree, 5 = strongly agree) after they finish the usability test
        tasks. Use this only with <strong>real participant responses</strong> — no results are pre-filled.
      </p>
      <form className="card sus-form" onSubmit={(e) => e.preventDefault()}>
        {SUS_STATEMENTS.map((statement, i) => (
          <fieldset key={statement} className="sus-item">
            <legend><strong>{i + 1}.</strong> {statement}</legend>
            <div className="sus-scale">
              {[1, 2, 3, 4, 5].map((v) => (
                <label key={v} className={`sus-option${answers[i] === v ? ' sus-on' : ''}`}>
                  <input
                    type="radio"
                    name={`sus-${i}`}
                    value={v}
                    checked={answers[i] === v}
                    onChange={() => setAnswers((prev) => prev.map((a, idx) => (idx === i ? v : a)))}
                  />
                  {v}
                </label>
              ))}
            </div>
          </fieldset>
        ))}
        <div className="sus-result" aria-live="polite">
          {complete ? (
            <>
              <p className="sus-score">SUS score: <strong>{score.toFixed(1)}</strong> / 100</p>
              <p className="small muted">
                {score >= 68 ? 'Above' : 'Below'} the commonly cited average of 68.
              </p>
            </>
          ) : (
            <p className="muted">Answered {answers.filter((a) => a !== null).length} of 10 statements.</p>
          )}
          <button type="button" className="btn btn-secondary" onClick={() => setAnswers(Array(10).fill(null))}>Clear answers</button>
        </div>
      </form>
      <p className="small muted">Full testing materials (tasks, observation sheet, questionnaire) are in <code>docs/Usability_Testing_Kit.md</code>.</p>
    </section>
  );
}
