// Small reusable building blocks that keep every screen visually consistent.

import { useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { getInitials } from '../utils/format';

/** Brand logo: vector (SVG) mark + wordmark. Scales sharply at any size. */
export function Logo({ to = '/', light = false }) {
  return (
    <Link to={to} className={`logo${light ? ' logo-light' : ''}`} aria-label="AutoCare Hub home">
      <svg className="logo-mark" viewBox="0 0 64 64" aria-hidden="true">
        <rect width="64" height="64" rx="14" fill="currentColor" />
        <path d="M14 38l5-12a5 5 0 0 1 4.6-3h16.8a5 5 0 0 1 4.6 3l5 12v8a2 2 0 0 1-2 2h-3a2 2 0 0 1-2-2v-2H21v2a2 2 0 0 1-2 2h-3a2 2 0 0 1-2-2z" fill="#fff" />
        <circle cx="22" cy="38" r="3" fill="#12355b" />
        <circle cx="42" cy="38" r="3" fill="#12355b" />
        <path d="M20 33l3.4-7.5h17.2L44 33z" fill="#2dd4bf" />
      </svg>
      <span className="logo-text">
        AutoCare <span className="logo-accent">Hub</span>
      </span>
    </Link>
  );
}

/** Page title + description + main actions. Also updates the browser tab title. */
export function PageHeader({ title, description, actions, icon: Icon }) {
  useEffect(() => {
    document.title = `${title} · AutoCare Hub`;
  }, [title]);
  return (
    <div className="page-header">
      <div className="page-header-text">
        <h1 className="page-title">
          {Icon && <Icon size={26} aria-hidden="true" className="page-title-icon" />}
          {title}
        </h1>
        {description && <p className="page-description">{description}</p>}
      </div>
      {actions && <div className="page-actions">{actions}</div>}
    </div>
  );
}

/** Coloured status label. Always contains text so colour is never the only cue. */
export function Badge({ tone = 'neutral', children, icon: Icon }) {
  return (
    <span className={`badge badge-${tone}`}>
      {Icon && <Icon size={14} aria-hidden="true" />}
      {children}
    </span>
  );
}

/** Friendly message + next step when a list is empty (never a blank screen). */
export function EmptyState({ icon: Icon, title, message, action }) {
  return (
    <div className="empty-state">
      {Icon && (
        <span className="empty-state-icon" aria-hidden="true">
          <Icon size={32} />
        </span>
      )}
      <h3>{title}</h3>
      {message && <p>{message}</p>}
      {action}
    </div>
  );
}

/** On/off switch with a visible label and description (role="switch"). */
export function Switch({ id, label, description, checked, onChange, icon: Icon }) {
  return (
    <div className="switch-row">
      {Icon && (
        <span className="switch-row-icon" aria-hidden="true">
          <Icon size={20} />
        </span>
      )}
      <div className="switch-text">
        <span className="switch-label" id={`${id}-label`}>{label}</span>
        {description && <span className="switch-description" id={`${id}-desc`}>{description}</span>}
      </div>
      <button
        type="button"
        id={id}
        role="switch"
        aria-checked={checked}
        aria-labelledby={`${id}-label`}
        aria-describedby={description ? `${id}-desc` : undefined}
        className={`switch${checked ? ' switch-on' : ''}`}
        onClick={() => onChange(!checked)}
      >
        <span className="switch-thumb" />
        <span className="switch-state" aria-hidden="true">{checked ? 'On' : 'Off'}</span>
      </button>
    </div>
  );
}

export function Avatar({ user, size = 40 }) {
  if (user?.avatar) {
    return <img src={user.avatar} alt="" className="avatar" style={{ width: size, height: size }} />;
  }
  return (
    <span className="avatar avatar-initials" style={{ width: size, height: size, fontSize: size * 0.4 }} aria-hidden="true">
      {getInitials(user?.name)}
    </span>
  );
}

/**
 * Accessible tabs (WAI-ARIA pattern): Left/Right arrow keys move between tabs.
 * tabs = [{ id, label, count? }]
 */
export function Tabs({ tabs, active, onChange, label }) {
  const refs = useRef({});
  function handleKeyDown(event, index) {
    let next = null;
    if (event.key === 'ArrowRight') next = (index + 1) % tabs.length;
    if (event.key === 'ArrowLeft') next = (index - 1 + tabs.length) % tabs.length;
    if (event.key === 'Home') next = 0;
    if (event.key === 'End') next = tabs.length - 1;
    if (next !== null) {
      event.preventDefault();
      onChange(tabs[next].id);
      refs.current[tabs[next].id]?.focus();
    }
  }
  return (
    <div className="tabs" role="tablist" aria-label={label}>
      {tabs.map((tab, index) => (
        <button
          key={tab.id}
          ref={(el) => (refs.current[tab.id] = el)}
          type="button"
          role="tab"
          id={`tab-${tab.id}`}
          aria-selected={active === tab.id}
          aria-controls={`panel-${tab.id}`}
          tabIndex={active === tab.id ? 0 : -1}
          className={`tab${active === tab.id ? ' tab-active' : ''}`}
          onClick={() => onChange(tab.id)}
          onKeyDown={(event) => handleKeyDown(event, index)}
        >
          {tab.icon && <tab.icon size={16} aria-hidden="true" />}
          {tab.label}
          {tab.count !== undefined && <span className="tab-count">{tab.count}</span>}
        </button>
      ))}
    </div>
  );
}

export function TabPanel({ id, children }) {
  return (
    <div role="tabpanel" id={`panel-${id}`} aria-labelledby={`tab-${id}`} className="tab-panel">
      {children}
    </div>
  );
}

/** Demo-only label used wherever a real external service would normally be required. */
export function DemoNote({ children }) {
  return <p className="demo-note">{children}</p>;
}
