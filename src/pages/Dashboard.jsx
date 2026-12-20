// User dashboard: the most important information first (visual hierarchy):
// 1) overdue alert, 2) summary numbers, 3) what needs attention, 4) recent history.
import { Link } from 'react-router-dom';
import {
  ArrowRight, Bot, CalendarClock, Car, CirclePlus, LayoutDashboard, Receipt, TriangleAlert, Wallet, Wrench,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import StatCard from '../components/StatCard';
import { Badge, EmptyState, PageHeader } from '../components/UI';
import { daysFromToday, formatCurrency, formatDate, formatNumber, relativeDays, todayISO, vehicleName } from '../utils/format';
import { REMINDER_STATUS_LABELS, REMINDER_STATUS_TONE, getReminderStatus, getVehicleHealth, sortByDueDate } from '../utils/maintenance';

const QUICK_ACTIONS = [
  { to: '/vehicles?new=1', label: 'Add vehicle', icon: Car },
  { to: '/services?new=1', label: 'Log a service', icon: Wrench },
  { to: '/expenses?new=1', label: 'Add expense', icon: Receipt },
  { to: '/reminders?new=1', label: 'Set reminder', icon: CalendarClock },
  { to: '/assistant', label: 'Ask AI assistant', icon: Bot },
];

export default function Dashboard() {
  const { currentUser, mine } = useApp();
  const { vehicles, services, expenses, reminders } = mine;

  const openReminders = sortByDueDate(reminders.filter((r) => !r.completed));
  const overdue = openReminders.filter((r) => getReminderStatus(r) === 'overdue');
  const dueIn30 = openReminders.filter((r) => getReminderStatus(r) !== 'overdue' && r.dueDate <= daysFromToday(30));
  const thisMonth = todayISO().slice(0, 7);
  const monthTotal = expenses.filter((e) => e.date.startsWith(thisMonth)).reduce((s, e) => s + e.amount, 0);
  const totalSpent = expenses.reduce((s, e) => s + e.amount, 0);
  const recentServices = [...services].sort((a, b) => b.date.localeCompare(a.date)).slice(0, 4);
  const findVehicle = (id) => vehicles.find((v) => v.id === id);

  return (
    <>
      <PageHeader
        title={`Welcome back, ${currentUser.name.split(' ')[0]}`}
        description="Here is the current status of your vehicles."
        icon={LayoutDashboard}
      />

      {overdue.length > 0 && (
        <div className="alert alert-danger alert-lg" role="alert">
          <TriangleAlert size={22} aria-hidden="true" />
          <div>
            <strong>{overdue.length} maintenance task{overdue.length > 1 ? 's are' : ' is'} overdue.</strong>{' '}
            {overdue.map((r) => `${r.title} (${vehicleName(findVehicle(r.vehicleId))})`).join(', ')}.
          </div>
          <Link to="/reminders?tab=overdue" className="btn btn-danger btn-sm">View overdue</Link>
        </div>
      )}

      <section aria-label="Summary" className="stat-grid">
        <StatCard icon={Car} label="Registered vehicles" value={vehicles.length} hint="View all vehicles" to="/vehicles" />
        <StatCard icon={CalendarClock} label="Due in next 30 days" value={dueIn30.length} hint={`${overdue.length} overdue`} tone="warning" to="/reminders" />
        <StatCard icon={Wallet} label="Spent this month" value={formatCurrency(monthTotal)} hint="See expense report" tone="accent" to="/expenses" />
        <StatCard icon={Receipt} label="Total maintenance expenses" value={formatCurrency(totalSpent)} hint={`${expenses.length} transactions`} tone="primary" to="/expenses" />
      </section>

      <section className="card quick-actions" aria-labelledby="qa-title">
        <h2 id="qa-title" className="card-title">Quick actions</h2>
        <div className="quick-grid">
          {QUICK_ACTIONS.map((a) => (
            <Link key={a.to} to={a.to} className="quick-action">
              <a.icon size={22} aria-hidden="true" />
              <span>{a.label}</span>
            </Link>
          ))}
        </div>
      </section>

      <div className="dash-grid">
        <section className="card" aria-labelledby="rem-title">
          <div className="card-head">
            <h2 id="rem-title" className="card-title">Upcoming maintenance</h2>
            <Link to="/reminders" className="text-link">All reminders <ArrowRight size={16} aria-hidden="true" /></Link>
          </div>
          {openReminders.length === 0 ? (
            <EmptyState icon={CalendarClock} title="No open reminders" message="Add a reminder so you never miss maintenance." action={<Link to="/reminders?new=1" className="btn btn-primary btn-sm">Add reminder</Link>} />
          ) : (
            <ul className="item-list">
              {openReminders.slice(0, 5).map((r) => {
                const status = getReminderStatus(r);
                return (
                  <li key={r.id} className="item-row">
                    <span className={`item-dot dot-${REMINDER_STATUS_TONE[status]}`} aria-hidden="true" />
                    <div className="item-main">
                      <strong>{r.title}</strong>
                      <span className="muted small">{vehicleName(findVehicle(r.vehicleId))} · {formatDate(r.dueDate)} ({relativeDays(r.dueDate)})</span>
                    </div>
                    <Badge tone={REMINDER_STATUS_TONE[status]}>{REMINDER_STATUS_LABELS[status]}</Badge>
                  </li>
                );
              })}
            </ul>
          )}
        </section>

        <section className="card" aria-labelledby="svc-title">
          <div className="card-head">
            <h2 id="svc-title" className="card-title">Recent service records</h2>
            <Link to="/services" className="text-link">Full history <ArrowRight size={16} aria-hidden="true" /></Link>
          </div>
          {recentServices.length === 0 ? (
            <EmptyState icon={Wrench} title="No services recorded" message="Log your first service to start building a history." action={<Link to="/services?new=1" className="btn btn-primary btn-sm">Log a service</Link>} />
          ) : (
            <ul className="item-list">
              {recentServices.map((s) => (
                <li key={s.id} className="item-row">
                  <span className="item-icon" aria-hidden="true"><Wrench size={18} /></span>
                  <div className="item-main">
                    <strong>{s.type}</strong>
                    <span className="muted small">{vehicleName(findVehicle(s.vehicleId))} · {s.provider} · {formatDate(s.date)}</span>
                  </div>
                  <span className="item-amount">{formatCurrency(s.cost)}</span>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>

      <section className="card" aria-labelledby="veh-title">
        <div className="card-head">
          <h2 id="veh-title" className="card-title">Vehicle overview</h2>
          <Link to="/vehicles" className="text-link">Manage vehicles <ArrowRight size={16} aria-hidden="true" /></Link>
        </div>
        {vehicles.length === 0 ? (
          <EmptyState
            icon={Car}
            title="You have not added a vehicle yet"
            message="Add your first vehicle to start tracking services, expenses and reminders."
            action={<Link to="/vehicles?new=1" className="btn btn-primary"><CirclePlus size={18} aria-hidden="true" /> Add your first vehicle</Link>}
          />
        ) : (
          <ul className="vehicle-mini-grid">
            {vehicles.map((v) => {
              const health = getVehicleHealth(v.id, reminders);
              return (
                <li key={v.id}>
                  <Link to={`/vehicles/${v.id}`} className="vehicle-mini">
                    <span className="vehicle-mini-icon" aria-hidden="true"><Car size={22} /></span>
                    <span className="item-main">
                      <strong>{v.year} {vehicleName(v)}</strong>
                      <span className="muted small">{v.registration} · {formatNumber(v.mileage)} km</span>
                      <Badge tone={health.tone}>{health.label}</Badge>
                    </span>
                  </Link>
                </li>
              );
            })}
          </ul>
        )}
      </section>
    </>
  );
}

