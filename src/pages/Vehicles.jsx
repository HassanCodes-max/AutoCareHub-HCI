import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Car, CirclePlus, Eye, Gauge, Fuel, Pencil, Search, Trash2, Upload, X } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { useToast } from '../components/Toast';
import Modal, { ConfirmDialog } from '../components/Modal';
import FormField, { FormAlert } from '../components/FormInput';
import { Badge, EmptyState, PageHeader } from '../components/UI';
import { useForm } from '../hooks/useForm';
import { validateVehicle } from '../utils/validation';
import { formatDate, formatNumber, vehicleName } from '../utils/format';
import { getReminderStatus, getVehicleHealth, sortByDueDate } from '../utils/maintenance';
import { FUEL_TYPES, VEHICLE_MAKES } from '../data/mockData';

export default function Vehicles() {
  const { mine, deleteVehicle, restoreVehicle } = useApp();
  const toast = useToast();
  const [params, setParams] = useSearchParams();
  const [query, setQuery] = useState('');
  const [fuel, setFuel] = useState('All');
  const [editing, setEditing] = useState(null); // null = closed, {} = new, vehicle = edit
  const [toDelete, setToDelete] = useState(null);

  // Dashboard quick action "Add vehicle" links here with ?new=1
  useEffect(() => {
    if (params.get('new') === '1') {
      setEditing({});
      setParams({}, { replace: true });
    }
  }, [params, setParams]);

  const q = query.trim().toLowerCase();
  const filtered = mine.vehicles.filter(
    (v) =>
      (fuel === 'All' || v.fuelType === fuel) &&
      (!q || `${v.make} ${v.model} ${v.registration} ${v.year}`.toLowerCase().includes(q)),
  );

  function linkedCounts(id) {
    return {
      services: mine.services.filter((s) => s.vehicleId === id).length,
      expenses: mine.expenses.filter((e) => e.vehicleId === id).length,
      reminders: mine.reminders.filter((r) => r.vehicleId === id).length,
    };
  }

  function confirmDelete() {
    const snapshot = deleteVehicle(toDelete.id);
    setToDelete(null);
    toast.success(`${vehicleName(snapshot.vehicle)} deleted.`, {
      action: {
        label: 'Undo',
        onClick: () => {
          restoreVehicle(snapshot);
          toast.info(`${vehicleName(snapshot.vehicle)} restored.`);
        },
      },
    });
  }

  const counts = toDelete ? linkedCounts(toDelete.id) : null;

  return (
    <>
      <PageHeader
        title="My vehicles"
        icon={Car}
        description="Add and manage the vehicles you want to track."
        actions={
          <button type="button" className="btn btn-primary" onClick={() => setEditing({})}>
            <CirclePlus size={18} aria-hidden="true" /> Add vehicle
          </button>
        }
      />

      {mine.vehicles.length > 0 && (
        <div className="toolbar" role="search">
          <div className="search-box">
            <Search size={18} aria-hidden="true" />
            <label htmlFor="vehicle-search" className="sr-only">Search vehicles</label>
            <input id="vehicle-search" className="input" type="search" placeholder="Search by make, model or registration" value={query} onChange={(e) => setQuery(e.target.value)} />
          </div>
          <div className="field-inline">
            <label htmlFor="vehicle-fuel">Fuel type</label>
            <select id="vehicle-fuel" className="input" value={fuel} onChange={(e) => setFuel(e.target.value)}>
              <option>All</option>
              {FUEL_TYPES.map((f) => <option key={f}>{f}</option>)}
            </select>
          </div>
          <p className="result-count" aria-live="polite">Showing {filtered.length} of {mine.vehicles.length} vehicles</p>
        </div>
      )}

      {mine.vehicles.length === 0 ? (
        <EmptyState
          icon={Car}
          title="No vehicles yet"
          message="Add your first vehicle to start recording services, expenses and reminders."
          action={<button type="button" className="btn btn-primary" onClick={() => setEditing({})}><CirclePlus size={18} aria-hidden="true" /> Add your first vehicle</button>}
        />
      ) : filtered.length === 0 ? (
        <EmptyState
          icon={Search}
          title="No vehicles match your search"
          message="Try a different word or clear the filters."
          action={<button type="button" className="btn btn-secondary" onClick={() => { setQuery(''); setFuel('All'); }}>Clear filters</button>}
        />
      ) : (
        <ul className="vehicle-grid">
          {filtered.map((v) => {
            const health = getVehicleHealth(v.id, mine.reminders);
            const next = sortByDueDate(mine.reminders.filter((r) => r.vehicleId === v.id && !r.completed))[0];
            return (
              <li key={v.id} className="card vehicle-card">
                <div className="vehicle-media">
                  {v.image ? <img src={v.image} alt={`Photo of ${vehicleName(v)}`} /> : <Car size={48} aria-hidden="true" />}
                  <span className="plate">{v.registration}</span>
                </div>
                <div className="vehicle-body">
                  <h2 className="vehicle-title">{v.year} {vehicleName(v)}</h2>
                  <Badge tone={health.tone}>{health.label}</Badge>
                  <dl className="spec-list">
                    <div><dt><Fuel size={16} aria-hidden="true" /> Fuel</dt><dd>{v.fuelType}</dd></div>
                    <div><dt><Gauge size={16} aria-hidden="true" /> Mileage</dt><dd>{formatNumber(v.mileage)} km</dd></div>
                  </dl>
                  <p className="small muted">
                    {next ? <>Next: <strong>{next.title}</strong> ({getReminderStatus(next) === 'overdue' ? 'overdue' : `due ${formatDate(next.dueDate)}`})</> : 'No open reminders'}
                  </p>
                </div>
                <div className="card-actions">
                  <Link to={`/vehicles/${v.id}`} className="btn btn-secondary btn-sm">
                    <Eye size={16} aria-hidden="true" /> Details
                  </Link>
                  <button type="button" className="btn btn-ghost btn-sm" onClick={() => setEditing(v)} aria-label={`Edit ${vehicleName(v)}`}>
                    <Pencil size={16} aria-hidden="true" /> Edit
                  </button>
                  <button type="button" className="btn btn-ghost-danger btn-sm" onClick={() => setToDelete(v)} aria-label={`Delete ${vehicleName(v)}`}>
                    <Trash2 size={16} aria-hidden="true" /> Delete
                  </button>
                </div>
              </li>
            );
          })}
        </ul>
      )}

      <VehicleFormModal vehicle={editing} onClose={() => setEditing(null)} />

      <ConfirmDialog
        open={!!toDelete}
        title="Delete this vehicle?"
        message={
          toDelete &&
          `${toDelete.year} ${vehicleName(toDelete)} (${toDelete.registration}) will be removed together with ${counts.services} service record(s), ${counts.expenses} expense(s) and ${counts.reminders} reminder(s). You can undo this for a few seconds afterwards.`
        }
        confirmLabel="Delete vehicle"
        onConfirm={confirmDelete}
        onCancel={() => setToDelete(null)}
      />
    </>
  );
}

const EMPTY_VEHICLE = { make: '', model: '', year: '', registration: '', fuelType: '', mileage: '', color: '', image: '' };

/** Add / edit vehicle dialog. `vehicle` = null (closed), {} (new) or an existing vehicle. */
export function VehicleFormModal({ vehicle, onClose }) {
  const { addVehicle, updateVehicle } = useApp();
  const toast = useToast();
  const isEdit = !!vehicle?.id;
  const form = useForm(EMPTY_VEHICLE, validateVehicle, 'vehicle');
  const [imageError, setImageError] = useState('');

  // Load the selected vehicle (or a blank form) each time the dialog opens.
  useEffect(() => {
    if (vehicle) form.reset({ ...EMPTY_VEHICLE, ...vehicle, year: String(vehicle.year ?? ''), mileage: String(vehicle.mileage ?? '') });
    setImageError('');
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [vehicle]);

  function handleImage(event) {
    const file = event.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setImageError('Please choose an image file (JPG, PNG or WebP).');
      return;
    }
    if (file.size > 300 * 1024) {
      setImageError('Image is larger than 300 KB. Please choose a smaller photo.');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      form.setValues((prev) => ({ ...prev, image: reader.result }));
      setImageError('');
    };
    reader.readAsDataURL(file);
  }

  const onSubmit = form.handleSubmit((values) => {
    const data = {
      ...values,
      model: values.model.trim(),
      registration: values.registration.trim().toUpperCase(),
      year: Number(values.year),
      mileage: Number(values.mileage),
    };
    if (isEdit) {
      updateVehicle(vehicle.id, data);
      toast.success(`${vehicleName(data)} updated successfully.`);
    } else {
      addVehicle(data);
      toast.success(`${vehicleName(data)} added successfully.`);
    }
    onClose();
  });

  return (
    <Modal
      open={!!vehicle}
      title={isEdit ? 'Edit vehicle' : 'Add a vehicle'}
      description="Fields marked * are required."
      onClose={onClose}
      size="lg"
      footer={
        <>
          <button type="button" className="btn btn-secondary" onClick={onClose}>Cancel</button>
          <button type="submit" form="vehicle-form" className="btn btn-primary">{isEdit ? 'Save changes' : 'Add vehicle'}</button>
        </>
      }
    >
      <form id="vehicle-form" onSubmit={onSubmit} noValidate className="form">
        <FormAlert message={form.formAlert} />
        <div className="form-grid">
          <FormField as="select" label="Make" required placeholderOption="Select make" options={VEHICLE_MAKES} {...form.field('make')} />
          <FormField label="Model" required placeholder="e.g. Corolla Altis" {...form.field('model')} />
          <FormField label="Year" type="number" inputMode="numeric" required placeholder="e.g. 2019" min="1980" {...form.field('year')} />
          <FormField label="Registration number" required placeholder="e.g. LEA-1234" hint="Letters followed by numbers." {...form.field('registration')} />
          <FormField as="select" label="Fuel type" required placeholderOption="Select fuel type" options={FUEL_TYPES} {...form.field('fuelType')} />
          <FormField label="Current mileage (km)" type="number" inputMode="numeric" min="0" required placeholder="e.g. 45000" hint="Odometer reading." {...form.field('mileage')} />
          <FormField label="Colour" placeholder="e.g. White" {...form.field('color')} />
          <div className="field">
            <span className="field-label">Photo <span className="field-optional">(optional, max 300 KB)</span></span>
            <div className="image-picker">
              {form.values.image ? (
                <>
                  <img src={form.values.image} alt="Selected vehicle preview" className="image-preview" />
                  <button type="button" className="btn btn-ghost btn-sm" onClick={() => form.setValues((p) => ({ ...p, image: '' }))}>
                    <X size={16} aria-hidden="true" /> Remove photo
                  </button>
                </>
              ) : (
                <label className="btn btn-secondary btn-sm file-label">
                  <Upload size={16} aria-hidden="true" /> Choose photo
                  <input type="file" accept="image/*" className="sr-only" onChange={handleImage} />
                </label>
              )}
            </div>
            {imageError && <p className="field-error" role="alert">{imageError}</p>}
          </div>
        </div>
      </form>
    </Modal>
  );
}
