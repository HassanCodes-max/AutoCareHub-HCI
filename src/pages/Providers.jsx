import { useState } from 'react';
import { Building2, CalendarPlus, Clock, Copy, Heart, Info, MapPin, Phone, Search, Star } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { useToast } from '../components/Toast';
import Modal from '../components/Modal';
import FormField, { FormAlert } from '../components/FormInput';
import { Badge, DemoNote, EmptyState, PageHeader } from '../components/UI';
import { useForm } from '../hooks/useForm';
import { formatDate, todayISO, vehicleName } from '../utils/format';
import { PROVIDER_CATEGORIES, WEEK_DAYS } from '../data/mockData';

/** Is the provider open right now? Uses the device clock and the working hours. */
export function isOpenNow(provider, now = new Date()) {
  if (!provider.days.includes(now.getDay())) return false;
  const time = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
  return time >= provider.openTime && time < provider.closeTime;
}

export function formatDays(days) {
  if (days.length === 7) return 'Every day';
  return WEEK_DAYS.filter((d) => days.includes(d.value)).map((d) => d.label).join(', ');
}

function Rating({ value, reviews }) {
  return (
    <span className="rating" aria-label={`Rated ${value} out of 5 from ${reviews} sample reviews`}>
      <Star size={16} aria-hidden="true" className="rating-star" />
      <strong>{value.toFixed(1)}</strong>
      <span className="muted small">({reviews})</span>
    </span>
  );
}

export default function Providers() {
  const { providers, currentUser, toggleFavouriteProvider } = useApp();
  const toast = useToast();
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('All');
  const [openOnly, setOpenOnly] = useState(false);
  const [savedOnly, setSavedOnly] = useState(false);
  const [sort, setSort] = useState('rating');
  const [selected, setSelected] = useState(null);

  const favourites = currentUser.favouriteProviders || [];
  const q = query.trim().toLowerCase();
  const list = providers
    .filter((p) => category === 'All' || p.category === category || p.services.includes(category))
    .filter((p) => !q || `${p.name} ${p.address} ${p.services.join(' ')}`.toLowerCase().includes(q))
    .filter((p) => !openOnly || isOpenNow(p))
    .filter((p) => !savedOnly || favourites.includes(p.id))
    .sort((a, b) => (sort === 'rating' ? b.rating - a.rating : a.name.localeCompare(b.name)));

  function toggleFavourite(provider) {
    const saved = toggleFavouriteProvider(provider.id);
    toast.success(saved ? `${provider.name} saved to your list.` : `${provider.name} removed from your saved list.`);
  }

  function clearFilters() {
    setQuery('');
    setCategory('All');
    setOpenOnly(false);
    setSavedOnly(false);
  }

  return (
    <>
      <PageHeader title="Service provider directory" icon={Building2} description="Find workshops by service, opening hours and rating." />

      <div className="alert alert-info">
        <Info size={18} aria-hidden="true" />
        <span>All providers, addresses, phone numbers and ratings on this page are <strong>fictional sample data</strong> for the prototype.</span>
      </div>

      <div className="toolbar" role="search">
        <div className="search-box">
          <Search size={18} aria-hidden="true" />
          <label htmlFor="provider-search" className="sr-only">Search providers</label>
          <input id="provider-search" type="search" className="input" placeholder="Search by name, area or service" value={query} onChange={(e) => setQuery(e.target.value)} />
        </div>
        <div className="field-inline">
          <label htmlFor="provider-sort">Sort</label>
          <select id="provider-sort" className="input" value={sort} onChange={(e) => setSort(e.target.value)}>
            <option value="rating">Highest rated</option>
            <option value="name">Name (A–Z)</option>
          </select>
        </div>
        <label className="check-chip">
          <input type="checkbox" checked={openOnly} onChange={(e) => setOpenOnly(e.target.checked)} /> Open now
        </label>
        <label className="check-chip">
          <input type="checkbox" checked={savedOnly} onChange={(e) => setSavedOnly(e.target.checked)} /> Saved only
        </label>
      </div>

      {/* Category filter chips: one click, always visible (recognition rather than recall) */}
      <div className="chip-row" role="group" aria-label="Filter by category">
        {['All', ...PROVIDER_CATEGORIES].map((c) => (
          <button key={c} type="button" className={`chip${category === c ? ' chip-active' : ''}`} aria-pressed={category === c} onClick={() => setCategory(c)}>
            {c}
          </button>
        ))}
      </div>
      <p className="result-count" aria-live="polite">{list.length} provider{list.length === 1 ? '' : 's'} found</p>

      {list.length === 0 ? (
        <EmptyState icon={Search} title="No providers found" message="Try another search or remove some filters." action={<button type="button" className="btn btn-secondary" onClick={clearFilters}>Clear filters</button>} />
      ) : (
        <ul className="provider-grid">
          {list.map((p) => {
            const open = isOpenNow(p);
            const saved = favourites.includes(p.id);
            return (
              <li key={p.id} className="card provider-card">
                <div className="provider-head">
                  <div>
                    <h2 className="provider-name">{p.name}</h2>
                    <Badge tone="neutral">{p.category}</Badge>
                  </div>
                  <button
                    type="button"
                    className={`icon-btn fav-btn${saved ? ' fav-on' : ''}`}
                    aria-pressed={saved}
                    aria-label={saved ? `Remove ${p.name} from saved` : `Save ${p.name}`}
                    onClick={() => toggleFavourite(p)}
                  >
                    <Heart size={20} aria-hidden="true" fill={saved ? 'currentColor' : 'none'} />
                  </button>
                </div>
                <Rating value={p.rating} reviews={p.reviews} />
                <ul className="provider-meta">
                  <li><MapPin size={16} aria-hidden="true" /> {p.address}</li>
                  <li><Phone size={16} aria-hidden="true" /> {p.phone}</li>
                  <li>
                    <Clock size={16} aria-hidden="true" /> {p.openTime}–{p.closeTime}, {formatDays(p.days)}{' '}
                    <Badge tone={open ? 'success' : 'neutral'}>{open ? 'Open now' : 'Closed now'}</Badge>
                  </li>
                </ul>
                <div className="card-actions">
                  <button type="button" className="btn btn-primary btn-sm" onClick={() => setSelected(p)}>View details</button>
                </div>
              </li>
            );
          })}
        </ul>
      )}

      <ProviderDetails provider={selected} onClose={() => setSelected(null)} />
    </>
  );
}

function validateRequest(values) {
  const errors = {};
  if (!values.vehicleId) errors.vehicleId = 'Choose which vehicle needs service.';
  if (!values.date) errors.date = 'Choose a preferred date.';
  else if (values.date < todayISO()) errors.date = 'Choose today or a future date.';
  return errors;
}

function ProviderDetails({ provider, onClose }) {
  const { mine, notify, logActivity } = useApp();
  const toast = useToast();
  const [requesting, setRequesting] = useState(false);
  const form = useForm({ vehicleId: '', date: '', note: '' }, validateRequest, 'request');

  function close() {
    setRequesting(false);
    form.reset();
    onClose();
  }

  async function copyPhone() {
    try {
      await navigator.clipboard.writeText(provider.phone);
      toast.success('Phone number copied to clipboard.');
    } catch {
      toast.error('Could not copy automatically. Please select the number and copy it manually.');
    }
  }

  const onRequest = form.handleSubmit((values) => {
    const vehicle = mine.vehicles.find((v) => v.id === values.vehicleId);
    notify('system', `Appointment request for ${vehicleName(vehicle)} at ${provider.name} on ${formatDate(values.date)} saved (demo — not sent).`);
    logActivity('provider', `Saved a demo appointment request with ${provider.name}`);
    toast.info('Request saved in AutoCare Hub only. This demo does not contact the provider — please call them to confirm.');
    close();
  });

  return (
    <Modal open={!!provider} title={provider?.name || ''} description={provider ? `${provider.category} · fictional sample provider` : ''} onClose={close} size="lg">
      {provider && (
        <div className="stack">
          <p>{provider.description}</p>
          <Rating value={provider.rating} reviews={provider.reviews} />
          <div>
            <h3 className="sub-title">Services offered</h3>
            <ul className="chip-row chip-row-static">
              {provider.services.map((s) => <li key={s} className="chip chip-static">{s}</li>)}
            </ul>
          </div>
          <dl className="spec-grid">
            <div><dt>Address</dt><dd>{provider.address}</dd></div>
            <div><dt>Phone</dt><dd>{provider.phone}</dd></div>
            <div><dt>Hours</dt><dd>{provider.openTime}–{provider.closeTime}</dd></div>
            <div><dt>Working days</dt><dd>{formatDays(provider.days)}</dd></div>
          </dl>

          {!requesting ? (
            <div className="form-actions form-actions-start">
              <button type="button" className="btn btn-primary" onClick={() => setRequesting(true)} disabled={mine.vehicles.length === 0}>
                <CalendarPlus size={18} aria-hidden="true" /> Request appointment
              </button>
              <button type="button" className="btn btn-secondary" onClick={copyPhone}>
                <Copy size={18} aria-hidden="true" /> Copy phone number
              </button>
            </div>
          ) : (
            <form onSubmit={onRequest} noValidate className="form request-form">
              <h3 className="sub-title">Request an appointment</h3>
              <FormAlert message={form.formAlert} />
              <div className="form-grid">
                <FormField as="select" label="Vehicle" required placeholderOption="Select vehicle" options={mine.vehicles.map((v) => ({ value: v.id, label: `${vehicleName(v)} (${v.registration})` }))} {...form.field('vehicleId')} />
                <FormField label="Preferred date" type="date" required min={todayISO()} {...form.field('date')} />
                <FormField as="textarea" label="What do you need?" className="span-2" placeholder="e.g. Oil change and brake check" {...form.field('note')} />
              </div>
              <DemoNote>Demonstration: the request is stored only in your notifications. No message is sent to the provider.</DemoNote>
              <div className="form-actions">
                <button type="button" className="btn btn-secondary" onClick={() => setRequesting(false)}>Back</button>
                <button type="submit" className="btn btn-primary">Save request</button>
              </div>
            </form>
          )}
        </div>
      )}
    </Modal>
  );
}
