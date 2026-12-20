// Main application navigation. The same items appear in the same order on every
// page (consistency, recognition rather than recall). The current page is
// highlighted and announced with aria-current="page" (visibility).

import { NavLink } from 'react-router-dom';
import {
  Bot, Building2, CalendarClock, Car, CircleHelp, LayoutDashboard, LogOut, PenTool,
  Receipt, Settings, ShieldCheck, User, Wrench, X,
} from 'lucide-react';
import { Logo } from './UI';

// `key` is the keyboard shortcut shown in the Help page.
export const USER_NAV = [
  { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard, key: 'd' },
  { to: '/vehicles', label: 'Vehicles', icon: Car, key: 'v' },
  { to: '/services', label: 'Service records', icon: Wrench, key: 's' },
  { to: '/expenses', label: 'Expenses', icon: Receipt, key: 'e' },
  { to: '/reminders', label: 'Reminders', icon: CalendarClock, key: 'r' },
  { to: '/providers', label: 'Service providers', icon: Building2, key: 'p' },
  { to: '/assistant', label: 'AI assistant', icon: Bot, key: 'a' },
];

export const ADMIN_NAV = [{ to: '/admin', label: 'Admin dashboard', icon: ShieldCheck, key: 'd' }];

const ACCOUNT_NAV = [
  { to: '/profile', label: 'Profile', icon: User },
  { to: '/settings', label: 'Settings', icon: Settings },
  { to: '/help', label: 'Help & shortcuts', icon: CircleHelp },
  { to: '/design', label: 'Design process', icon: PenTool },
];

export default function Sidebar({ isAdmin, open, onClose, onLogout }) {
  const mainNav = isAdmin ? ADMIN_NAV : USER_NAV;
  const link = (item) => (
    <li key={item.to}>
      <NavLink to={item.to} className="side-link" onClick={onClose}>
        <item.icon size={20} aria-hidden="true" />
        <span>{item.label}</span>
      </NavLink>
    </li>
  );

  return (
    <>
      <aside id="app-sidebar" className={`sidebar${open ? ' sidebar-open' : ''}`} aria-label="Application">
        <div className="sidebar-top">
          <Logo to={isAdmin ? '/admin' : '/dashboard'} light />
          <button type="button" className="icon-btn sidebar-close" aria-label="Close menu" onClick={onClose}>
            <X size={22} aria-hidden="true" />
          </button>
        </div>
        <nav aria-label="Main">
          <p className="side-heading">{isAdmin ? 'Administration' : 'My garage'}</p>
          <ul className="side-list">{mainNav.map(link)}</ul>
          <p className="side-heading">Account</p>
          <ul className="side-list">{ACCOUNT_NAV.map(link)}</ul>
        </nav>
        <button type="button" className="side-link side-logout" onClick={onLogout}>
          <LogOut size={20} aria-hidden="true" />
          <span>Log out</span>
        </button>
      </aside>
      {open && <div className="sidebar-backdrop" onClick={onClose} aria-hidden="true" />}
    </>
  );
}
