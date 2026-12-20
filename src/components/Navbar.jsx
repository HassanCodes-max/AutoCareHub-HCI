// Public navigation bar for the landing, login, signup and design-process pages.
import { useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { Menu, X } from 'lucide-react';
import { Logo } from './UI';
import { useApp } from '../context/AppContext';

const LINKS = [
  { href: '/#features', label: 'Features' },
  { href: '/#how-it-works', label: 'How it works' },
  { href: '/#assistant', label: 'AI assistant' },
  { href: '/#team', label: 'Team' },
];

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const { currentUser, isAdmin } = useApp();

  return (
    <header className="public-nav">
      <a href="#main-content" className="skip-link">Skip to main content</a>
      <div className="container public-nav-inner">
        <Logo />
        <button
          type="button"
          className="icon-btn public-nav-toggle"
          aria-expanded={open}
          aria-controls="public-menu"
          aria-label={open ? 'Close menu' : 'Open menu'}
          onClick={() => setOpen((v) => !v)}
        >
          {open ? <X size={24} aria-hidden="true" /> : <Menu size={24} aria-hidden="true" />}
        </button>
        <nav id="public-menu" className={`public-menu${open ? ' public-menu-open' : ''}`} aria-label="Main">
          <ul>
            {LINKS.map((link) => (
              <li key={link.href}>
                <a href={link.href} onClick={() => setOpen(false)}>{link.label}</a>
              </li>
            ))}
            <li>
              <NavLink to="/design" onClick={() => setOpen(false)}>Design process</NavLink>
            </li>
          </ul>
          <div className="public-menu-actions">
            {currentUser ? (
              <Link to={isAdmin ? '/admin' : '/dashboard'} className="btn btn-primary">
                Go to {isAdmin ? 'admin panel' : 'dashboard'}
              </Link>
            ) : (
              <>
                <Link to="/login" className="btn btn-ghost">Log in</Link>
                <Link to="/signup" className="btn btn-primary">Get started</Link>
              </>
            )}
          </div>
        </nav>
      </div>
    </header>
  );
}
