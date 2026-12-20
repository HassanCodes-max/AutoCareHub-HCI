// Summary number card used on dashboards. The number is the most prominent
// element (visual hierarchy), with a plain-language label and optional context.
import { Link } from 'react-router-dom';

export default function StatCard({ icon: Icon, label, value, hint, tone = 'primary', to }) {
  const content = (
    <>
      <span className={`stat-icon stat-icon-${tone}`} aria-hidden="true">
        <Icon size={22} />
      </span>
      <div className="stat-text">
        <span className="stat-label">{label}</span>
        <span className="stat-value">{value}</span>
        {hint && <span className="stat-hint">{hint}</span>}
      </div>
    </>
  );
  // When `to` is given, the whole card is a link (larger target, Fitts's law).
  return to ? (
    <Link to={to} className="card stat-card stat-card-link">{content}</Link>
  ) : (
    <div className="card stat-card">{content}</div>
  );
}
