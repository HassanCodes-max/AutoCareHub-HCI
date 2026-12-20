// Shell for all logged-in pages: sidebar + top bar + page content + mobile tab bar.
import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { Bell, Bot, CalendarClock, Car, CircleCheck, LayoutDashboard, Menu, MoreHorizontal, Moon, Sun, Wrench } from 'lucide-react';
import Sidebar, { ADMIN_NAV, USER_NAV } from './Sidebar';
import { ConfirmDialog } from './Modal';
import Modal from './Modal';
import { Avatar } from './UI';
import { useApp } from '../context/AppContext';
import { useToast } from './Toast';
import { formatDateTime, relativeDays, vehicleName } from '../utils/format';
import { getReminderStatus } from '../utils/maintenance';

const MOBILE_TABS = [
  { to: '/dashboard', label: 'Home', icon: LayoutDashboard },
  { to: '/vehicles', label: 'Vehicles', icon: Car },
  { to: '/reminders', label: 'Reminders', icon: CalendarClock },
  { to: '/assistant', label: 'Assistant', icon: Bot },
];

export default function AppLayout() {
  const { currentUser, isAdmin, logout, settings, updateSettings } = useApp();
  const toast = useToast();
  const navigate = useNavigate();
  const location = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);
  const [confirmLogout, setConfirmLogout] = useState(false);
  const [showShortcuts, setShowShortcuts] = useState(false);
  const mainRef = useRef(null);

  // Move focus to the page content after navigation so screen-reader and
  // keyboard users start reading the new page from the top.
  useEffect(() => {
    window.scrollTo(0, 0);
    mainRef.current?.focus({ preventScroll: true });
  }, [location.pathname]);

  // Single-key shortcuts for frequent users (Shneiderman rule 2).
  // They can be switched off in Settings (WCAG 2.1.4 character key shortcuts).
  useEffect(() => {
    function onKeyDown(event) {
      if (!settings.shortcuts || event.ctrlKey || event.metaKey || event.altKey) return;
      const tag = event.target.tagName;
      if (['INPUT', 'TEXTAREA', 'SELECT'].includes(tag) || event.target.isContentEditable) return;
      if (document.querySelector('dialog[open]')) return;
      if (event.key === '?') {
        setShowShortcuts(true);
        return;
      }
      const item = (isAdmin ? ADMIN_NAV : USER_NAV).find((n) => n.key === event.key.toLowerCase());
      if (item) navigate(item.to);
    }
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [settings.shortcuts, isAdmin, navigate]);

  function handleLogout() {
    setConfirmLogout(false);
    logout();
    toast.info('You have been logged out.');
    navigate('/login');
  }

  function toggleTheme() {
    const theme = settings.theme === 'dark' ? 'light' : 'dark';
    updateSettings({ theme });
    toast.info(`${theme === 'dark' ? 'Dark' : 'Light'} mode turned on.`);
  }

  return (
    <div className="app-shell">
      <a href="#main-content" className="skip-link">Skip to main content</a>
      <Sidebar isAdmin={isAdmin} open={menuOpen} onClose={() => setMenuOpen(false)} onLogout={() => setConfirmLogout(true)} />

      <div className="app-main">
        <header className="topbar">
          <button
            type="button"
            className="icon-btn topbar-menu"
            aria-label="Open menu"
            aria-expanded={menuOpen}
            aria-controls="app-sidebar"
            onClick={() => setMenuOpen(true)}
          >
            <Menu size={24} aria-hidden="true" />
          </button>
          <p className="topbar-greeting">
            {isAdmin ? <span className="badge badge-info">Administrator</span> : <>Hello, <strong>{currentUser.name.split(' ')[0]}</strong></>}
          </p>
          <div className="topbar-actions">
            <button
              type="button"
              className="icon-btn"
              onClick={toggleTheme}
              aria-label={settings.theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
              title={settings.theme === 'dark' ? 'Light mode' : 'Dark mode'}
            >
              {settings.theme === 'dark' ? <Sun size={20} aria-hidden="true" /> : <Moon size={20} aria-hidden="true" />}
            </button>
            {!isAdmin && <NotificationBell />}
            <Link to="/profile" className="topbar-profile" aria-label="Open your profile">
              <Avatar user={currentUser} size={36} />
              <span className="topbar-name">{currentUser.name}</span>
            </Link>
          </div>
        </header>

        <main id="main-content" ref={mainRef} tabIndex={-1} className="page">
          <Outlet />
        </main>
      </div>

      {!isAdmin && (
        <nav className="mobile-tabbar" aria-label="Quick navigation">
          {MOBILE_TABS.map((tab) => (
            <NavLink key={tab.to} to={tab.to} className="mobile-tab">
              <tab.icon size={22} aria-hidden="true" />
              <span>{tab.label}</span>
            </NavLink>
          ))}
          <button type="button" className="mobile-tab" onClick={() => setMenuOpen(true)} aria-controls="app-sidebar" aria-expanded={menuOpen}>
            <MoreHorizontal size={22} aria-hidden="true" />
            <span>More</span>
          </button>
        </nav>
      )}

      <ConfirmDialog
        open={confirmLogout}
        title="Log out of AutoCare Hub?"
        message="You will need to enter your email and password again to access your vehicles."
        confirmLabel="Log out"
        tone="primary"
        onConfirm={handleLogout}
        onCancel={() => setConfirmLogout(false)}
      />

      <Modal open={showShortcuts} title="Keyboard shortcuts" onClose={() => setShowShortcuts(false)} size="sm">
        <ShortcutList isAdmin={isAdmin} />
        <p className="muted small">Shortcuts can be turned off in Settings.</p>
      </Modal>
    </div>
  );
}

export function ShortcutList({ isAdmin }) {
  const items = isAdmin ? ADMIN_NAV : USER_NAV;
  return (
    <table className="table table-compact">
      <thead>
        <tr><th scope="col">Key</th><th scope="col">Action</th></tr>
      </thead>
      <tbody>
        {items.map((item) => (
          <tr key={item.to}><td><kbd>{item.key.toUpperCase()}</kbd></td><td>Go to {item.label}</td></tr>
        ))}
        <tr><td><kbd>?</kbd></td><td>Show this list</td></tr>
        <tr><td><kbd>Tab</kbd> / <kbd>Shift</kbd>+<kbd>Tab</kbd></td><td>Move between controls</td></tr>
        <tr><td><kbd>Esc</kbd></td><td>Close a dialog or menu</td></tr>
      </tbody>
    </table>
  );
}

/** Bell icon with a count badge and a drop-down list of alerts. */
function NotificationBell() {
  const { mine, settings, markAllNotificationsRead } = useApp();
  const [open, setOpen] = useState(false);
  const wrapperRef = useRef(null);

  // Live reminder alerts (overdue or due within 7 days) — only if enabled in Settings.
  const reminderAlerts = settings.notifyReminders
    ? mine.reminders
        .filter((r) => ['overdue', 'due-soon'].includes(getReminderStatus(r)))
        .map((r) => ({
          id: r.id,
          overdue: getReminderStatus(r) === 'overdue',
          text: `${r.title} — ${vehicleName(mine.vehicles.find((v) => v.id === r.vehicleId))} (${getReminderStatus(r) === 'overdue' ? 'overdue, was due' : 'due'} ${relativeDays(r.dueDate)})`,
        }))
    : [];
  const stored = [...mine.notifications]
    .filter((n) => settings.notifyUpdates || n.type !== 'service')
    .sort((a, b) => b.date.localeCompare(a.date))
    .slice(0, 6);
  const unread = stored.filter((n) => !n.read).length + reminderAlerts.length;

  // Close when clicking outside or pressing Escape.
  useEffect(() => {
    if (!open) return undefined;
    const onClick = (e) => !wrapperRef.current?.contains(e.target) && setOpen(false);
    const onKey = (e) => e.key === 'Escape' && setOpen(false);
    document.addEventListener('mousedown', onClick);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onClick);
      document.removeEventListener('keydown', onKey);
    };
  }, [open]);

  return (
    <div className="bell" ref={wrapperRef}>
      <button
        type="button"
        className="icon-btn"
        aria-expanded={open}
        aria-controls="notification-panel"
        aria-label={`Notifications, ${unread} new`}
        onClick={() => setOpen((v) => !v)}
      >
        <Bell size={20} aria-hidden="true" />
        {unread > 0 && <span className="bell-count" aria-hidden="true">{unread > 9 ? '9+' : unread}</span>}
      </button>
      {open && (
        <div id="notification-panel" className="bell-panel card" role="region" aria-label="Notifications">
          <div className="bell-head">
            <h2>Notifications</h2>
            <button type="button" className="btn btn-ghost btn-sm" onClick={markAllNotificationsRead}>
              <CircleCheck size={16} aria-hidden="true" /> Mark all read
            </button>
          </div>
          {reminderAlerts.length === 0 && stored.length === 0 && <p className="muted bell-empty">You are all caught up.</p>}
          <ul className="bell-list">
            {reminderAlerts.map((alert) => (
              <li key={alert.id} className={`bell-item ${alert.overdue ? 'bell-item-danger' : 'bell-item-warning'}`}>
                <CalendarClock size={18} aria-hidden="true" />
                <div>
                  <Link to="/reminders" onClick={() => setOpen(false)}>{alert.text}</Link>
                </div>
              </li>
            ))}
            {stored.map((n) => (
              <li key={n.id} className={`bell-item${n.read ? '' : ' bell-item-unread'}`}>
                <Wrench size={18} aria-hidden="true" />
                <div>
                  <p>{n.message}{!n.read && <span className="sr-only"> (new)</span>}</p>
                  <time className="muted small" dateTime={n.date}>{formatDateTime(n.date)}</time>
                </div>
              </li>
            ))}
          </ul>
          {!settings.notifyReminders && (
            <p className="muted small bell-note">
              Reminder alerts are turned off. <Link to="/settings" onClick={() => setOpen(false)}>Change in Settings</Link>
            </p>
          )}
        </div>
      )}
    </div>
  );
}
