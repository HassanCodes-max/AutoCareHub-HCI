import { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { CirclePlus, Pencil, Search, Trash2, Wrench } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { useToast } from '../components/Toast';
import Modal, { ConfirmDialog } from '../components/Modal';
import FormField, { CheckboxField, FormAlert } from '../components/FormInput';
import { EmptyState, PageHeader } from '../components/UI';
import { useForm } from '../hooks/useForm';
import { validateService } from '../utils/validation';
import { formatCurrency, formatDate, formatNumber, todayISO, vehicleName } from '../utils/format';
import { SERVICE_TYPES } from '../data/mockData';

export default function Services() {
  const { mine, deleteService, restoreService } = useApp();
  const toast = useToast();
  const [params, setParams] = useSearchParams();
  const [query, setQuery] = useState('');
  const [vehicleFilter, setVehicleFilter] = useState(params.get('vehicle') || 'all');
  const [typeFilter, setTypeFilter] = useState('all');
  const [sort, setSort] = useState('newest');
  const [editing, setEditing] = useState(null);
  const [toDelete, setToDelete] = useState(null);

  // Open the form directly from quick actions (?new=1&vehicle=...).
  useEffect(() => {
    if (params.get('new') === '1') {
      setEditing({ vehicleId: params.get('vehicle') || '' });
      setParams({}, { replace: true });
    }
  }, [params, setParams]);

  const findVehicle = (id) => mine.vehicles.find((v) => v.id === id);

  const records = useMemo(() => {
    const q = query.trim().toLowerCase();
    return mine.services
      .filter((s) => vehicleFilter === 'all' || s.vehicleId === vehicleFilter)
      .filter((s) => typeFilter === 'all' || s.type === typeFilter)
      .filter((s) => !q || `${s.type} ${s.provider} ${s.description}`.toLowerCase().includes(q))
      .sort((a, b) => (sort === 'newest' ? b.date.localeCompare(a.date) : sort === 'oldest' ? a.date.localeCompare(b.date) : b.cost - a.cost));
  }, [mine.services, query, vehicleFilter, typeFilter, sort]);

  const filtersActive = query || vehicleFilter !== 'all' || typeFilter !== 'all';
  const filteredTotal = records.reduce((sum, s) => sum + s.cost, 0);

  function clearFilters() {
    setQuery('');
    setVehicleFilter('all');
    setTypeFilter('all');
  }

  function confirmDelete() {
    const removed = deleteService(toDelete.id);
    setToDelete(null);
    toast.success(`Service record "${removed.record.type}" deleted.`, {
      action: { label: 'Undo', onClick: () => { restoreService(removed); toast.info('Service record restored.'); } },
    });
  }

  if (mine.vehicles.length === 0) {
    return (
      <>
        <PageHeader title="Service records" icon={Wrench} />
        <EmptyState icon={Wrench} title="Add a vehicle first" message="Service records belong to a vehicle. Add your vehicle, then come back to log services." action={<Link to="/vehicles?new=1" className="btn btn-primary">Add a vehicle</Link>} />
      </>
    );
  }

  return (
    <>
      <PageHeader
        title="Service records"
        icon={Wrench}
        description="Your complete maintenance and repair history."
        actions={
          <button type="button" className="btn btn-primary" onClick={() => setEditing({ vehicleId: vehicleFilter !== 'all' ? vehicleFilter : '' })}>
            <CirclePlus size={18} aria-hidden="true" /> Add service record
          </button>
        }
      />

      <div className="toolbar" role="search">
        <div className="search-box">
          <Search size={18} aria-hidden="true" />
          <label htmlFor="filter-service-search" className="sr-only">Search service records</label>
          <input id="filter-service-search" type="search" className="input" placeholder="Search type, workshop or notes" value={query} onChange={(e) => setQuery(e.target.value)} />
        </div>
        <div className="field-inline">
          <label htmlFor="filter-service-vehicle">Vehicle</label>
          <select id="filter-service-vehicle" className="input" value={vehicleFilter} onChange={(e) => setVehicleFilter(e.target.value)}>
            <option value="all">All vehicles</option>
            {mine.vehicles.map((v) => <option key={v.id} value={v.id}>{vehicleName(v)} ({v.registration})</option>)}
          </select>
        </div>
        <div className="field-inline">
          <label htmlFor="filter-service-type">Type</label>
          <select id="filter-service-type" className="input" value={typeFilter} onChange={(e) => setTypeFilter(e.target.value)}>
            <option value="all">All types</option>
            {SERVICE_TYPES.map((t) => <option key={t}>{t}</option>)}
          </select>
        </div>
        <div className="field-inline">
          <label htmlFor="filter-service-sort">Sort</label>
          <select id="filter-service-sort" className="input" value={sort} onChange={(e) => setSort(e.target.value)}>
            <option value="newest">Newest first</option>
            <option value="oldest">Oldest first</option>
            <option value="cost">Highest cost</option>
          </select>
        </div>
      </div>
      <div className="toolbar-meta">
        <p className="result-count" aria-live="polite">
          Showing {records.length} of {mine.services.length} records · Total {formatCurrency(filteredTotal)}
        </p>
        {filtersActive && <button type="button" className="link-btn" onClick={clearFilters}>Clear filters</button>}
      </div>

      {records.length === 0 ? (
        <EmptyState
          icon={Search}
          title={mine.services.length === 0 ? 'No service records yet' : 'No records match your filters'}
          message={mine.services.length === 0 ? 'Log your first service to start building a history.' : 'Try another search word or clear the filters.'}
          action={
            mine.services.length === 0
              ? <button type="button" className="btn btn-primary" onClick={() => setEditing({})}>Add service record</button>
              : <button type="button" className="btn btn-secondary" onClick={clearFilters}>Clear filters</button>
          }
        />
      ) : (
        <div className="card table-card">
          <table className="table table-responsive">
            <caption className="sr-only">Service records</caption>
            <thead>
              <tr>
                <th scope="col">Date</th>
                <th scope="col">Service</th>
                <th scope="col">Vehicle</th>
                <th scope="col">Provider</th>
                <th scope="col" className="num">Mileage</th>
                <th scope="col" className="num">Cost</th>
                <th scope="col"><span className="sr-only">Actions</span></th>
              </tr>
            </thead>
            <tbody>
              {records.map((s) => (
                <tr key={s.id}>
                  <td data-label="Date">{formatDate(s.date)}</td>
                  <td data-label="Service">
                    <strong>{s.type}</strong>
                    {s.description && <span className="cell-sub">{s.description}</span>}
                  </td>
                  <td data-label="Vehicle">{vehicleName(findVehicle(s.vehicleId))}</td>
                  <td data-label="Provider">{s.provider}</td>
                  <td data-label="Mileage" className="num">{s.mileage !== '' ? `${formatNumber(s.mileage)} km` : '—'}</td>
                  <td data-label="Cost" className="num"><strong>{formatCurrency(s.cost)}</strong></td>
                  <td className="row-actions">
                    <button type="button" className="icon-btn" aria-label={`Edit ${s.type} on ${formatDate(s.date)}`} onClick={() => setEditing(s)}>
                      <Pencil size={18} aria-hidden="true" />
                    </button>
                    <button type="button" className="icon-btn icon-btn-danger" aria-label={`Delete ${s.type} on ${formatDate(s.date)}`} onClick={() => setToDelete(s)}>
                      <Trash2 size={18} aria-hidden="true" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <ServiceFormModal record={editing} onClose={() => setEditing(null)} />

      <ConfirmDialog
        open={!!toDelete}
        title="Delete this service record?"
        message={toDelete && `"${toDelete.type}" on ${formatDate(toDelete.date)} (${formatCurrency(toDelete.cost)}) will be removed${toDelete.expenseId ? ', together with its linked expense' : ''}.`}
        confirmLabel="Delete record"
        onConfirm={confirmDelete}
        onCancel={() => setToDelete(null)}
      />
    </>
  );
}

const EMPTY = { vehicleId: '', type: '', date: '', provider: '', mileage: '', cost: '', description: '', createExpense: true };

function ServiceFormModal({ record, onClose }) {
  const { mine, providers, addService, updateService } = useApp();
  const toast = useToast();
  const isEdit = !!record?.id;
  const form = useForm(EMPTY, validateService, 'service');

  useEffect(() => {
    if (record) form.reset({ ...EMPTY, date: todayISO(), ...record, mileage: String(record.mileage ?? ''), cost: String(record.cost ?? '') });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [record]);

  const selectedVehicle = mine.vehicles.find((v) => v.id === form.values.vehicleId);

  const onSubmit = form.handleSubmit((values) => {
    const { createExpense, ...data } = values;
    if (isEdit) {
      updateService(record.id, data);
      toast.success('Service record updated.');
    } else {
      addService(data, { createExpense });
      toast.success(`Service record added${createExpense && Number(data.cost) > 0 ? ' and cost added to expenses' : ''}.`);
    }
    onClose();
  });

  return (
    <Modal
      open={!!record}
      title={isEdit ? 'Edit service record' : 'Add a service record'}
      description="Fields marked * are required."
      onClose={onClose}
      size="lg"
      footer={
        <>
          <button type="button" className="btn btn-secondary" onClick={onClose}>Cancel</button>
          <button type="submit" form="service-form" className="btn btn-primary">{isEdit ? 'Save changes' : 'Add record'}</button>
        </>
      }
    >
      <form id="service-form" onSubmit={onSubmit} noValidate className="form">
        <FormAlert message={form.formAlert} />
        <div className="form-grid">
          <FormField
            as="select"
            label="Vehicle"
            required
            placeholderOption="Select vehicle"
            options={mine.vehicles.map((v) => ({ value: v.id, label: `${vehicleName(v)} (${v.registration})` }))}
            {...form.field('vehicleId')}
          />
          <FormField as="select" label="Service type" required placeholderOption="Select service type" options={SERVICE_TYPES} {...form.field('type')} />
          <FormField label="Service date" type="date" required max={todayISO()} {...form.field('date')} />
          {/* datalist suggests known providers but still allows any workshop name */}
          <FormField label="Service provider" required list="provider-options" placeholder="Workshop name" {...form.field('provider')} />
          <datalist id="provider-options">
            {providers.map((p) => <option key={p.id} value={p.name} />)}
          </datalist>
          <FormField
            label="Mileage at service (km)"
            type="number"
            min="0"
            inputMode="numeric"
            hint={
              selectedVehicle
                ? form.values.mileage !== '' && Number(form.values.mileage) < Number(selectedVehicle.mileage) && !isEdit
                  ? `⚠ Lower than the current odometer (${formatNumber(selectedVehicle.mileage)} km). Please double-check — this is fine if you are logging an older service.`
                  : `Current odometer: ${formatNumber(selectedVehicle.mileage)} km`
                : undefined
            }
            {...form.field('mileage')}
          />
          <FormField label="Cost (Rs)" type="number" min="0" inputMode="numeric" required placeholder="e.g. 8500" {...form.field('cost')} />
          <FormField as="textarea" label="Description" className="span-2" placeholder="What was done? e.g. oil and filter replaced" {...form.field('description')} />
        </div>
        {!isEdit && (
          <CheckboxField
            id="service-createExpense"
            name="createExpense"
            checked={form.values.createExpense}
            onChange={form.handleChange}
            label="Also record this cost in Expenses (category: Maintenance)"
          />
        )}
      </form>
    </Modal>
  );
}
