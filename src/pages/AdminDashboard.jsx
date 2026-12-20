// Administrator panel (Module 3). Visible only to the admin role (see App.jsx).
import { useEffect, useState } from 'react';
import {
  Activity, Building2, Car, CirclePlus, Database, Pencil, RotateCcw, Search, Server, ShieldCheck, Trash2, Users, Wrench,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { useToast } from '../components/Toast';
import Modal, { ConfirmDialog } from '../components/Modal';
import FormField, { FormAlert } from '../components/FormInput';
import StatCard from '../components/StatCard';
import { BarList } from '../components/Charts';
import { Badge, EmptyState, PageHeader, TabPanel, Tabs } from '../components/UI';
import { useForm } from '../hooks/useForm';
import { validateProvider } from '../utils/validation';
import { formatCurrency, formatDate, formatDateTime, formatNumber, vehicleName } from '../utils/format';
import { getVehicleHealth } from '../utils/maintenance';
import { storageUsage } from '../utils/storage';
import { isSpeechSupported } from '../utils/speech';
import { PROVIDER_CATEGORIES, WEEK_DAYS } from '../data/mockData';
import { formatDays } from './Providers';

const TABS = [
  { id: 'overview', label: 'Overview', icon: ShieldCheck },
  { id: 'users', label: 'Users', icon: Users },
  { id: 'vehicles', label: 'Vehicles', icon: Car },
  { id: 'providers', label: 'Service providers', icon: Building2 },
  { id: 'activity', label: 'Activity', icon: Activity },
  { id: 'system', label: 'System', icon: Server },
];

export default function AdminDashboard() {
  const [tab, setTab] = useState('overview');
  return (
    <>
      <PageHeader title="Admin dashboard" icon={ShieldCheck} description="Manage users, vehicles and service providers across the platform." />
      <Tabs tabs={TABS} active={tab} onChange={setTab} label="Admin sections" />
      <TabPanel id={tab}>
        {tab === 'overview' && <Overview goTo={setTab} />}
        {tab === 'users' && <UsersTab />}
        {tab === 'vehicles' && <VehiclesTab />}
        {tab === 'providers' && <ProvidersTab />}
        {tab === 'activity' && <ActivityTab />}
        {tab === 'system' && <SystemTab />}
      </TabPanel>
    </>
  );
}

function SearchInput({ id, value, onChange, placeholder }) {
  return (
    <div className="search-box">
      <Search size={18} aria-hidden="true" />
      <label htmlFor={id} className="sr-only">{placeholder}</label>
      <input id={id} type="search" className="input" placeholder={placeholder} value={value} onChange={(e) => onChange(e.target.value)} />
    </div>
  );
}

function Overview({ goTo }) {
  const { users, vehicles, providers, services, expenses, activity } = useApp();
  const owners = users.filter((u) => u.role === 'user');
  const fuelData = Object.entries(
    vehicles.reduce((acc, v) => ({ ...acc, [v.fuelType]: (acc[v.fuelType] || 0) + 1 }), {}),
  ).map(([label, value]) => ({ label, value })).sort((a, b) => b.value - a.value);

  return (
    <div className="stack">
      <section className="stat-grid" aria-label="Platform summary">
        <StatCard icon={Users} label="Total users" value={owners.length} hint={`${owners.filter((u) => u.status === 'active').length} active`} />
        <StatCard icon={Car} label="Registered vehicles" value={vehicles.length} tone="accent" />
        <StatCard icon={Building2} label="Service providers" value={providers.length} tone="warning" />
        <StatCard icon={Wrench} label="Service records" value={services.length} hint={`${formatCurrency(expenses.reduce((s, e) => s + e.amount, 0))} in expenses`} tone="primary" />
      </section>
      <div className="dash-grid">
        <section className="card" aria-labelledby="ra-title">
          <div className="card-head">
            <h2 id="ra-title" className="card-title">Recent platform activity</h2>
            <button type="button" className="text-link link-btn" onClick={() => goTo('activity')}>View all</button>
          </div>
          <ActivityList items={activity.slice(0, 6)} />
        </section>
        <section className="card">
          <BarList title="Vehicles by fuel type" data={fuelData} formatValue={(v) => `${v} vehicle${v === 1 ? '' : 's'}`} />
        </section>
      </div>
    </div>
  );
}

function ActivityList({ items }) {
  if (items.length === 0) return <p className="muted">No activity yet.</p>;
  return (
    <ul className="item-list">
      {items.map((a) => (
        <li key={a.id} className="item-row">
          <span className="item-icon" aria-hidden="true"><Activity size={16} /></span>
          <div className="item-main">
            <span><strong>{a.user}</strong> — {a.action}</span>
            <time className="muted small" dateTime={a.date}>{formatDateTime(a.date)}</time>
          </div>
          <Badge tone="neutral">{a.type}</Badge>
        </li>
      ))}
    </ul>
  );
}

function UsersTab() {
  const { users, vehicles, setUserStatus, currentUser } = useApp();
  const toast = useToast();
  const [query, setQuery] = useState('');
  const [pending, setPending] = useState(null);
  const q = query.trim().toLowerCase();
  const list = users.filter((u) => !q || `${u.name} ${u.email} ${u.city}`.toLowerCase().includes(q));

  function confirm() {
    const next = pending.status === 'active' ? 'suspended' : 'active';
    setUserStatus(pending.id, next);
    toast.success(`${pending.name} has been ${next === 'suspended' ? 'suspended' : 're-activated'}.`);
    setPending(null);
  }

  return (
    <section className="card table-card" aria-labelledby="users-title">
      <div className="card-head card-head-pad">
        <h2 id="users-title" className="card-title">User management</h2>
        <SearchInput id="user-search" value={query} onChange={setQuery} placeholder="Search users" />
      </div>
      <table className="table table-responsive">
        <caption className="sr-only">Registered users</caption>
        <thead>
          <tr>
            <th scope="col">Name</th><th scope="col">Email</th><th scope="col">Role</th>
            <th scope="col" className="num">Vehicles</th><th scope="col">Joined</th><th scope="col">Status</th>
            <th scope="col"><span className="sr-only">Actions</span></th>
          </tr>
        </thead>
        <tbody>
          {list.map((u) => (
            <tr key={u.id}>
              <td data-label="Name"><strong>{u.name}</strong></td>
              <td data-label="Email">{u.email}</td>
              <td data-label="Role">{u.role === 'admin' ? 'Administrator' : 'Vehicle owner'}</td>
              <td data-label="Vehicles" className="num">{vehicles.filter((v) => v.ownerId === u.id).length}</td>
              <td data-label="Joined">{formatDate(u.joined)}</td>
              <td data-label="Status"><Badge tone={u.status === 'active' ? 'success' : 'danger'}>{u.status === 'active' ? 'Active' : 'Suspended'}</Badge></td>
              <td className="row-actions">
                {u.id !== currentUser.id && u.role !== 'admin' && (
                  <button type="button" className={`btn btn-sm ${u.status === 'active' ? 'btn-ghost-danger' : 'btn-secondary'}`} onClick={() => setPending(u)}>
                    {u.status === 'active' ? 'Suspend' : 'Activate'}
                  </button>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      {list.length === 0 && <EmptyState icon={Search} title="No users match your search" />}
      <ConfirmDialog
        open={!!pending}
        title={pending?.status === 'active' ? 'Suspend this user?' : 'Re-activate this user?'}
        message={pending && (pending.status === 'active'
          ? `${pending.name} will not be able to log in until the account is re-activated.`
          : `${pending.name} will be able to log in again.`)}
        confirmLabel={pending?.status === 'active' ? 'Suspend user' : 'Activate user'}
        tone={pending?.status === 'active' ? 'danger' : 'primary'}
        onConfirm={confirm}
        onCancel={() => setPending(null)}
      />
    </section>
  );
}

function VehiclesTab() {
  const { vehicles, users, reminders } = useApp();
  const [query, setQuery] = useState('');
  const q = query.trim().toLowerCase();
  const owner = (id) => users.find((u) => u.id === id);
  const list = vehicles.filter((v) => !q || `${v.make} ${v.model} ${v.registration} ${owner(v.ownerId)?.name}`.toLowerCase().includes(q));
  return (
    <section className="card table-card" aria-labelledby="av-title">
      <div className="card-head card-head-pad">
        <h2 id="av-title" className="card-title">Vehicle overview</h2>
        <SearchInput id="av-search" value={query} onChange={setQuery} placeholder="Search vehicles or owners" />
      </div>
      <table className="table table-responsive">
        <caption className="sr-only">All registered vehicles</caption>
        <thead>
          <tr><th scope="col">Vehicle</th><th scope="col">Registration</th><th scope="col">Owner</th><th scope="col">Fuel</th><th scope="col" className="num">Mileage</th><th scope="col">Status</th></tr>
        </thead>
        <tbody>
          {list.map((v) => {
            const health = getVehicleHealth(v.id, reminders);
            return (
              <tr key={v.id}>
                <td data-label="Vehicle"><strong>{v.year} {vehicleName(v)}</strong></td>
                <td data-label="Registration">{v.registration}</td>
                <td data-label="Owner">{owner(v.ownerId)?.name || 'Unknown'}</td>
                <td data-label="Fuel">{v.fuelType}</td>
                <td data-label="Mileage" className="num">{formatNumber(v.mileage)} km</td>
                <td data-label="Status"><Badge tone={health.tone}>{health.label}</Badge></td>
              </tr>
            );
          })}
        </tbody>
      </table>
      {list.length === 0 && <EmptyState icon={Search} title="No vehicles match your search" />}
    </section>
  );
}

function ProvidersTab() {
  const { providers, deleteProvider, restoreProvider } = useApp();
  const toast = useToast();
  const [editing, setEditing] = useState(null);
  const [toDelete, setToDelete] = useState(null);

  function confirmDelete() {
    const removed = deleteProvider(toDelete.id);
    setToDelete(null);
    toast.success(`${removed.name} deleted.`, { action: { label: 'Undo', onClick: () => restoreProvider(removed) } });
  }

  return (
    <section className="card table-card" aria-labelledby="ap-title">
      <div className="card-head card-head-pad">
        <h2 id="ap-title" className="card-title">Service provider management</h2>
        <button type="button" className="btn btn-primary btn-sm" onClick={() => setEditing({})}>
          <CirclePlus size={16} aria-hidden="true" /> Add provider
        </button>
      </div>
      {providers.length === 0 ? (
        <EmptyState icon={Building2} title="No service providers" message="Add the first provider to the directory." />
      ) : (
        <table className="table table-responsive">
          <caption className="sr-only">Service providers</caption>
          <thead>
            <tr><th scope="col">Name</th><th scope="col">Category</th><th scope="col">Phone</th><th scope="col">Hours</th><th scope="col" className="num">Rating</th><th scope="col"><span className="sr-only">Actions</span></th></tr>
          </thead>
          <tbody>
            {providers.map((p) => (
              <tr key={p.id}>
                <td data-label="Name"><strong>{p.name}</strong><span className="cell-sub">{p.address}</span></td>
                <td data-label="Category">{p.category}</td>
                <td data-label="Phone">{p.phone}</td>
                <td data-label="Hours">{p.openTime}–{p.closeTime}<span className="cell-sub">{formatDays(p.days)}</span></td>
                <td data-label="Rating" className="num">{Number(p.rating).toFixed(1)}</td>
                <td className="row-actions">
                  <button type="button" className="icon-btn" aria-label={`Edit ${p.name}`} onClick={() => setEditing(p)}><Pencil size={18} aria-hidden="true" /></button>
                  <button type="button" className="icon-btn icon-btn-danger" aria-label={`Delete ${p.name}`} onClick={() => setToDelete(p)}><Trash2 size={18} aria-hidden="true" /></button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
      <ProviderFormModal provider={editing} onClose={() => setEditing(null)} />
      <ConfirmDialog
        open={!!toDelete}
        title="Delete this service provider?"
        message={toDelete && `${toDelete.name} will be removed from the directory for all users.`}
        confirmLabel="Delete provider"
        onConfirm={confirmDelete}
        onCancel={() => setToDelete(null)}
      />
    </section>
  );
}

const EMPTY_PROVIDER = { name: '', category: '', services: '', address: '', phone: '', openTime: '09:00', closeTime: '18:00', days: [1, 2, 3, 4, 5, 6], rating: '4', description: '' };

function ProviderFormModal({ provider, onClose }) {
  const { addProvider, updateProvider } = useApp();
  const toast = useToast();
  const isEdit = !!provider?.id;
  const form = useForm(EMPTY_PROVIDER, validateProvider, 'provider');

  useEffect(() => {
    if (provider) {
      form.reset({ ...EMPTY_PROVIDER, ...provider, services: (provider.services || []).join(', '), rating: String(provider.rating ?? '4') });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [provider]);

  function toggleDay(day) {
    form.setValues((prev) => ({
      ...prev,
      days: prev.days.includes(day) ? prev.days.filter((d) => d !== day) : [...prev.days, day],
    }));
  }

  const onSubmit = form.handleSubmit((values) => {
    const data = {
      ...values,
      name: values.name.trim(),
      rating: Number(values.rating),
      services: values.services.split(',').map((s) => s.trim()).filter(Boolean),
    };
    if (data.services.length === 0) data.services = [data.category];
    if (isEdit) {
      updateProvider(provider.id, data);
      toast.success(`${data.name} updated.`);
    } else {
      addProvider(data);
      toast.success(`${data.name} added to the directory.`);
    }
    onClose();
  });

  const daysError = form.visibleError('days');

  return (
    <Modal
      open={!!provider}
      title={isEdit ? 'Edit service provider' : 'Add service provider'}
      description="Fields marked * are required."
      onClose={onClose}
      size="lg"
      footer={
        <>
          <button type="button" className="btn btn-secondary" onClick={onClose}>Cancel</button>
          <button type="submit" form="provider-form" className="btn btn-primary">{isEdit ? 'Save changes' : 'Add provider'}</button>
        </>
      }
    >
      <form id="provider-form" onSubmit={onSubmit} noValidate className="form">
        <FormAlert message={form.formAlert} />
        <div className="form-grid">
          <FormField label="Name" required {...form.field('name')} />
          <FormField as="select" label="Main category" required placeholderOption="Select category" options={PROVIDER_CATEGORIES} {...form.field('category')} />
          <FormField label="Services offered" hint="Separate with commas." className="span-2" placeholder="e.g. Oil Change, Filter Replacement" {...form.field('services')} />
          <FormField label="Address" required className="span-2" {...form.field('address')} />
          <FormField label="Phone" type="tel" required {...form.field('phone')} />
          <FormField label="Rating (demo, 1–5)" type="number" min="1" max="5" step="0.1" required {...form.field('rating')} />
          <FormField label="Opens at" type="time" required {...form.field('openTime')} />
          <FormField label="Closes at" type="time" required {...form.field('closeTime')} />
          <fieldset className="field span-2" aria-describedby={daysError ? 'provider-days-error' : undefined}>
            <legend className="field-label">Working days <span className="field-required" aria-hidden="true">*</span></legend>
            <div className="chip-row">
              {WEEK_DAYS.map((d) => (
                <label key={d.value} className={`check-chip${form.values.days.includes(d.value) ? ' check-chip-on' : ''}`}>
                  <input type="checkbox" id={d.value === 1 ? 'provider-days' : undefined} checked={form.values.days.includes(d.value)} onChange={() => toggleDay(d.value)} /> {d.label}
                </label>
              ))}
            </div>
            {daysError && <p id="provider-days-error" className="field-error">{daysError}</p>}
          </fieldset>
          <FormField as="textarea" label="Description" className="span-2" {...form.field('description')} />
        </div>
      </form>
    </Modal>
  );
}

function ActivityTab() {
  const { activity } = useApp();
  const [type, setType] = useState('all');
  const types = ['all', ...new Set(activity.map((a) => a.type))];
  const list = activity.filter((a) => type === 'all' || a.type === type);
  return (
    <section className="card" aria-labelledby="act-title">
      <div className="card-head">
        <h2 id="act-title" className="card-title">Platform activity log</h2>
        <div className="field-inline">
          <label htmlFor="act-type">Type</label>
          <select id="act-type" className="input" value={type} onChange={(e) => setType(e.target.value)}>
            {types.map((t) => <option key={t} value={t}>{t === 'all' ? 'All types' : t}</option>)}
          </select>
        </div>
      </div>
      <ActivityList items={list} />
    </section>
  );
}

function SystemTab() {
  const { users, vehicles, services, expenses, reminders, providers, resetDemoData } = useApp();
  const toast = useToast();
  const [confirmReset, setConfirmReset] = useState(false);
  const rows = [
    ['Application', 'AutoCare Hub HCI prototype v1.0.0'],
    ['Architecture', 'Frontend only — React + Vite, no backend server'],
    ['Data storage', `Browser LocalStorage (≈ ${(storageUsage() / 1024).toFixed(1)} KB used)`],
    ['Authentication', 'Simulated in the browser (demonstration only)'],
    ['AI assistant', 'Rule-based simulated responses — no external AI API'],
    ['Speech synthesis', isSpeechSupported() ? 'Supported by this browser' : 'Not supported by this browser'],
    ['Records', `${users.length} users · ${vehicles.length} vehicles · ${services.length} services · ${expenses.length} expenses · ${reminders.length} reminders · ${providers.length} providers`],
  ];
  return (
    <section className="card" aria-labelledby="sys-title">
      <h2 id="sys-title" className="card-title"><Database size={20} aria-hidden="true" /> System information</h2>
      <table className="table table-compact">
        <tbody>
          {rows.map(([k, v]) => <tr key={k}><th scope="row">{k}</th><td>{v}</td></tr>)}
        </tbody>
      </table>
      <div className="danger-zone">
        <p className="small muted">Restore the original sample data for a fresh demonstration.</p>
        <button type="button" className="btn btn-ghost-danger" onClick={() => setConfirmReset(true)}>
          <RotateCcw size={18} aria-hidden="true" /> Reset demo data
        </button>
      </div>
      <ConfirmDialog
        open={confirmReset}
        title="Reset all demo data?"
        message="All users, vehicles, records and providers will be restored to the original sample data. This cannot be undone."
        confirmLabel="Reset data"
        onConfirm={() => { resetDemoData(); setConfirmReset(false); toast.success('Demo data has been reset.'); }}
        onCancel={() => setConfirmReset(false)}
      />
    </section>
  );
}

