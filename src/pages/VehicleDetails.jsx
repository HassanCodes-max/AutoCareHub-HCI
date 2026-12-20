import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, CalendarClock, Car, Gauge, Pencil, Receipt, Wrench } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { VehicleFormModal } from './Vehicles';
import StatCard from '../components/StatCard';
import { Badge, EmptyState, PageHeader } from '../components/UI';
import { formatCurrency, formatDate, formatNumber, relativeDays, vehicleName } from '../utils/format';
import { REMINDER_STATUS_LABELS, REMINDER_STATUS_TONE, getReminderStatus, getVehicleHealth, sortByDueDate } from '../utils/maintenance';

export default function VehicleDetails() {
  const { id } = useParams();
  const { mine } = useApp();
  const [editing, setEditing] = useState(null);
  const vehicle = mine.vehicles.find((v) => v.id === id);

  if (!vehicle) {
    return (
      <EmptyState
        icon={Car}
        title="Vehicle not found"
        message="This vehicle may have been deleted, or the link is incorrect."
        action={<Link to="/vehicles" className="btn btn-primary">Back to my vehicles</Link>}
      />
    );
  }

  const services = mine.services.filter((s) => s.vehicleId === id).sort((a, b) => b.date.localeCompare(a.date));
  const expenses = mine.expenses.filter((e) => e.vehicleId === id);
  const reminders = sortByDueDate(mine.reminders.filter((r) => r.vehicleId === id && !r.completed));
  const health = getVehicleHealth(id, mine.reminders);
  const total = expenses.reduce((s, e) => s + e.amount, 0);

  return (
    <>
      <Link to="/vehicles" className="back-link"><ArrowLeft size={16} aria-hidden="true" /> All vehicles</Link>
      <PageHeader
        title={`${vehicle.year} ${vehicleName(vehicle)}`}
        description={`Registration ${vehicle.registration} · ${vehicle.fuelType}${vehicle.color ? ` · ${vehicle.color}` : ''}`}
        actions={
          <>
            <button type="button" className="btn btn-secondary" onClick={() => setEditing(vehicle)}>
              <Pencil size={18} aria-hidden="true" /> Edit
            </button>
            <Link to={`/services?new=1&vehicle=${id}`} className="btn btn-primary">
              <Wrench size={18} aria-hidden="true" /> Log a service
            </Link>
          </>
        }
      />

      <div className="detail-hero card">
        <div className="vehicle-media vehicle-media-lg">
          {vehicle.image ? <img src={vehicle.image} alt={`Photo of ${vehicleName(vehicle)}`} /> : <Car size={64} aria-hidden="true" />}
        </div>
        <div className="stack">
          <Badge tone={health.tone}>{health.label}</Badge>
          <dl className="spec-grid">
            <div><dt>Make</dt><dd>{vehicle.make}</dd></div>
            <div><dt>Model</dt><dd>{vehicle.model}</dd></div>
            <div><dt>Year</dt><dd>{vehicle.year}</dd></div>
            <div><dt>Registration</dt><dd>{vehicle.registration}</dd></div>
            <div><dt>Fuel type</dt><dd>{vehicle.fuelType}</dd></div>
            <div><dt>Mileage</dt><dd>{formatNumber(vehicle.mileage)} km</dd></div>
          </dl>
        </div>
      </div>

      <section className="stat-grid" aria-label="Vehicle summary">
        <StatCard icon={Wrench} label="Service records" value={services.length} hint={services[0] ? `Last: ${formatDate(services[0].date)}` : 'None yet'} />
        <StatCard icon={Receipt} label="Total spent" value={formatCurrency(total)} hint={`${expenses.length} expenses`} tone="accent" />
        <StatCard icon={CalendarClock} label="Open reminders" value={reminders.length} tone="warning" />
        <StatCard icon={Gauge} label="Odometer" value={`${formatNumber(vehicle.mileage)} km`} tone="primary" />
      </section>

      <div className="dash-grid">
        <section className="card" aria-labelledby="vd-services">
          <div className="card-head">
            <h2 id="vd-services" className="card-title">Service history</h2>
            <Link to={`/services?vehicle=${id}`} className="text-link">Open in service records</Link>
          </div>
          {services.length === 0 ? (
            <p className="muted">No services recorded for this vehicle yet.</p>
          ) : (
            <ol className="timeline">
              {services.map((s) => (
                <li key={s.id}>
                  <strong>{s.type}</strong> — {formatCurrency(s.cost)}
                  <span className="muted small">{formatDate(s.date)} · {s.provider}{s.mileage !== '' ? ` · ${formatNumber(s.mileage)} km` : ''}</span>
                  {s.description && <span className="small">{s.description}</span>}
                </li>
              ))}
            </ol>
          )}
        </section>
        <section className="card" aria-labelledby="vd-reminders">
          <div className="card-head">
            <h2 id="vd-reminders" className="card-title">Upcoming maintenance</h2>
            <Link to={`/reminders?new=1&vehicle=${id}`} className="text-link">Add reminder</Link>
          </div>
          {reminders.length === 0 ? (
            <p className="muted">No open reminders for this vehicle.</p>
          ) : (
            <ul className="item-list">
              {reminders.map((r) => {
                const status = getReminderStatus(r);
                return (
                  <li key={r.id} className="item-row">
                    <div className="item-main">
                      <strong>{r.title}</strong>
                      <span className="muted small">{formatDate(r.dueDate)} ({relativeDays(r.dueDate)})</span>
                    </div>
                    <Badge tone={REMINDER_STATUS_TONE[status]}>{REMINDER_STATUS_LABELS[status]}</Badge>
                  </li>
                );
              })}
            </ul>
          )}
        </section>
      </div>

      <VehicleFormModal vehicle={editing} onClose={() => setEditing(null)} />
    </>
  );
}
