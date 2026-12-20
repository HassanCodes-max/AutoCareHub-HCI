// Shared two-column layout for Login and Signup (consistency between the two screens).
import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, CalendarClock, Receipt, Wrench } from 'lucide-react';
import { Logo } from './UI';

export default function AuthLayout({ title, subtitle, children }) {
  useEffect(() => {
    document.title = `${title} · AutoCare Hub`;
  }, [title]);

  return (
    <div className="auth-page">
      <a href="#main-content" className="skip-link">Skip to main content</a>
      <aside className="auth-brand">
        <Logo light />
        <div className="auth-brand-text">
          <h2>Your vehicle’s maintenance, organised.</h2>
          <ul>
            <li><Wrench size={20} aria-hidden="true" /> Complete service history</li>
            <li><CalendarClock size={20} aria-hidden="true" /> Reminders before things are due</li>
            <li><Receipt size={20} aria-hidden="true" /> Clear monthly expense reports</li>
          </ul>
        </div>
        <p className="auth-brand-foot">Team AutoSync · IST HCI project</p>
      </aside>
      <main id="main-content" tabIndex={-1} className="auth-main">
        <div className="auth-card">
          <Link to="/" className="back-link">
            <ArrowLeft size={16} aria-hidden="true" /> Back to home
          </Link>
          <div className="auth-mobile-logo"><Logo /></div>
          <h1 className="auth-title">{title}</h1>
          {subtitle && <p className="muted">{subtitle}</p>}
          {children}
        </div>
      </main>
    </div>
  );
}
