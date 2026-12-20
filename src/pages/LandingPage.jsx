import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight, Bot, Building2, CalendarClock, Car, CircleCheck, LayoutDashboard, Receipt,
  ShieldCheck, UserCog, Wrench, TriangleAlert, Bell,
} from 'lucide-react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';

// The eight approved project modules, shown as feature cards.
const FEATURES = [
  { icon: UserCog, title: 'Secure account & profile', text: 'Sign up, log in and keep your personal details up to date.' },
  { icon: Car, title: 'Vehicle management', text: 'Store make, model, registration, fuel type and mileage for every vehicle.' },
  { icon: Wrench, title: 'Service records', text: 'Keep a searchable history of every service, repair and workshop visit.' },
  { icon: Receipt, title: 'Expense tracking & reports', text: 'See where your money goes by month, category and vehicle.' },
  { icon: CalendarClock, title: 'Maintenance reminders', text: 'Never miss an oil change, token tax or insurance renewal again.' },
  { icon: Building2, title: 'Service provider directory', text: 'Find workshops by category, opening hours and rating.' },
  { icon: Bot, title: 'AI vehicle care assistant', text: 'Get general maintenance guidance and understand warning lights.' },
  { icon: ShieldCheck, title: 'Admin panel', text: 'Administrators manage users, vehicles and service providers.' },
];

const STEPS = [
  { title: 'Create your free account', text: 'Register with your name and email in under a minute.' },
  { title: 'Add your vehicles', text: 'Enter basic details once — AutoCare Hub keeps everything organised.' },
  { title: 'Log services & set reminders', text: 'Record maintenance and get reminded before things are due.' },
];

const TEAM = [
  { name: 'Mudasir Ahmed', reg: '240201031', role: 'Team Lead', modules: ['User Authentication & Profile Management', 'Vehicle Management', 'Admin Panel & Management'] },
  { name: 'M. Hamza Tariq', reg: '240201055', role: 'Team Member', modules: ['Maintenance & Service Records', 'Expense Tracking & Reports', 'Maintenance Reminders & Dashboard'] },
  { name: 'Hassan Ali', reg: '240201075', role: 'Team Member', modules: ['Service Provider Directory', 'AI Vehicle Care Assistant'] },
];

export default function LandingPage() {
  useEffect(() => {
    document.title = 'AutoCare Hub · Vehicle maintenance made simple';
  }, []);

  return (
    <>
      <Navbar />
      <main id="main-content" tabIndex={-1}>
        {/* ---- Hero ---- */}
        <section className="hero">
          <div className="container hero-grid">
            <div className="hero-text">
              <span className="eyebrow">Vehicle maintenance &amp; service management</span>
              <h1>Keep every vehicle healthy, on schedule and on budget.</h1>
              <p className="lead">
                AutoCare Hub brings your vehicles, service history, expenses and maintenance reminders into one
                clear dashboard — with a helpful assistant for everyday car-care questions.
              </p>
              <div className="hero-actions">
                <Link to="/signup" className="btn btn-accent btn-lg">
                  Create free account <ArrowRight size={18} aria-hidden="true" />
                </Link>
                <Link to="/login" className="btn btn-outline-light btn-lg">Try the demo</Link>
              </div>
              <ul className="hero-points">
                <li><CircleCheck size={18} aria-hidden="true" /> Works on mobile, tablet and desktop</li>
                <li><CircleCheck size={18} aria-hidden="true" /> Dark mode and larger text options</li>
              </ul>
            </div>

            {/* Illustrative dashboard preview built with HTML/CSS (not a screenshot). */}
            <div className="hero-preview" aria-hidden="true">
              <div className="preview-window">
                <div className="preview-bar"><span /><span /><span /></div>
                <div className="preview-body">
                  <div className="preview-stats">
                    <div><LayoutDashboard size={16} /> <strong>2</strong> vehicles</div>
                    <div><Bell size={16} /> <strong>3</strong> reminders</div>
                    <div><Receipt size={16} /> <strong>Rs 42k</strong> this month</div>
                  </div>
                  <div className="preview-alert"><TriangleAlert size={16} /> Token tax overdue — Toyota Corolla</div>
                  <div className="preview-row"><Wrench size={16} /> Oil change · GreenLine Lube Centre <span>Rs 8,500</span></div>
                  <div className="preview-row"><CalendarClock size={16} /> Tyre rotation · due in 5 days <span className="preview-chip">Due soon</span></div>
                  <div className="preview-bars">
                    {[40, 65, 35, 80, 55, 70].map((h, i) => <span key={i} style={{ height: `${h}%` }} />)}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ---- Benefits ---- */}
        <section className="section" aria-labelledby="benefits-title">
          <div className="container">
            <h2 id="benefits-title" className="section-title">Why vehicle owners use AutoCare Hub</h2>
            <div className="benefits">
              <div className="benefit"><strong>Never miss maintenance</strong><p>Overdue and upcoming tasks are highlighted in red and amber, just like your dashboard lights.</p></div>
              <div className="benefit"><strong>Know your real running cost</strong><p>Monthly and category charts show exactly where money is spent.</p></div>
              <div className="benefit"><strong>Everything in one place</strong><p>No more lost receipts or service booklets — your history is always one click away.</p></div>
            </div>
          </div>
        </section>

        {/* ---- Features ---- */}
        <section id="features" className="section section-alt" aria-labelledby="features-title">
          <div className="container">
            <h2 id="features-title" className="section-title">Everything you need to care for your vehicle</h2>
            <p className="section-lead">Eight connected modules designed around real vehicle-owner tasks.</p>
            <ul className="feature-grid">
              {FEATURES.map((f) => (
                <li key={f.title} className="card feature-card">
                  <span className="feature-icon" aria-hidden="true"><f.icon size={24} /></span>
                  <h3>{f.title}</h3>
                  <p>{f.text}</p>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* ---- How it works ---- */}
        <section id="how-it-works" className="section" aria-labelledby="how-title">
          <div className="container">
            <h2 id="how-title" className="section-title">How it works</h2>
            <ol className="steps">
              {STEPS.map((step, i) => (
                <li key={step.title} className="step">
                  <span className="step-number" aria-hidden="true">{i + 1}</span>
                  <h3>{step.title}</h3>
                  <p>{step.text}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        {/* ---- AI assistant ---- */}
        <section id="assistant" className="section section-alt" aria-labelledby="assistant-title">
          <div className="container assistant-intro">
            <div>
              <span className="eyebrow eyebrow-dark">AI Vehicle Care Assistant</span>
              <h2 id="assistant-title" className="section-title">Ask everyday car-care questions</h2>
              <p>
                “When should I change my engine oil?” “What does this warning light mean?” The assistant gives clear,
                general guidance and can summarise your own reminders and spending.
              </p>
              <p className="notice">
                <TriangleAlert size={18} aria-hidden="true" />
                The assistant provides general information only and is not a replacement for a professional vehicle inspection.
              </p>
            </div>
            <div className="chat-sample card" aria-label="Example conversation">
              <p className="bubble bubble-user">How often should I check tyre pressure?</p>
              <p className="bubble bubble-bot">At least once a month and before long trips — check when the tyres are cold and use the pressure printed on the driver’s door frame.</p>
            </div>
          </div>
        </section>

        {/* ---- Team ---- */}
        <section id="team" className="section" aria-labelledby="team-title">
          <div className="container">
            <h2 id="team-title" className="section-title">Team AutoSync</h2>
            <p className="section-lead">
              Human-Computer Interaction &amp; Computer Graphics · Institute of Space Technology, Islamabad · CS-05-A
            </p>
            <ul className="team-grid">
              {TEAM.map((m) => (
                <li key={m.reg} className="card team-card">
                  <h3>{m.name}</h3>
                  <p className="muted">{m.role} · {m.reg}</p>
                  <ul className="team-modules">
                    {m.modules.map((mod) => <li key={mod}>{mod}</li>)}
                  </ul>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* ---- Call to action ---- */}
        <section className="cta">
          <div className="container cta-inner">
            <h2>Ready to organise your vehicle care?</h2>
            <p>Create an account, or explore the prototype with the demo account.</p>
            <div className="hero-actions">
              <Link to="/signup" className="btn btn-accent btn-lg">Get started</Link>
              <Link to="/login" className="btn btn-outline-light btn-lg">Log in with demo account</Link>
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
