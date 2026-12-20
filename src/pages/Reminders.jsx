import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { CalendarCheck, CalendarClock, CircleCheck, CirclePlus, Pencil, RotateCcw, Trash2, Gauge } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { useToast } from '../components/Toast';
import Modal, { ConfirmDialog } from '../components/Modal';
import FormField, { FormAlert } from '../components/FormInput';
import { Badge, EmptyState, PageHeader, TabPanel, Tabs } from '../components/UI';
import { useForm } from '../hooks/useForm';
import { validateReminder } from '../utils/validation';
import { daysUntil, formatDate, formatNumber, relativeDays, todayISO, vehicleName } from '../utils/format';
import { REMINDER_STATUS_LABELS, REMINDER_STATUS_TONE, getReminderStatus, sortByDueDate } from '../utils/maintenance';
import { REMINDER_TYPES } from '../data/mockData';

export default function Reminders() {
  const { mine, setReminderCompleted, deleteReminder, restoreReminder } = useApp();
  const toast = useToast();
  const [params, setParams] = useSearchParams();
  const [tab, setTab] = useState(params.get('tab') || 'upcoming');
  const [editing, setEditing] = useState(null);
  const [toDelete, setToDelete] = useState(null);

  useEffect(() => {
    if (params.get('new') === '1') {
      setEditing({ vehicleId: params.get('vehicle') || '' });
    }
    if (params.size > 0) setParams({}, { replace: true });
  }, [params, setParams]);

  const withStatus = mine.reminders.map((r) => ({ ...r, status: getReminderStatus(r) }));
  const groups = {
    upcoming: sortByDueDate(withStatus.filter((r) => r.status === 'upcoming' || r.status === 'due-soon')),
    overdue: sortByDueDate(withStatus.filter((r) => r.status === 'overdue')),
    completed: [...withStatus.filter((r) => r.status === 'completed')].sort((a, b) => b.completedOn.localeCompare(a.completedOn)),
    all: sortByDueDate(withStatus),
  };
  const tabs = [
    { id: 'upcoming', label: 'Upcoming', count: groups.upcoming.length },
    { id: 'overdue', label: 'Overdue', count: groups.overdue.length },
    { id: 'completed', label: 'Completed', count: groups.completed.length },
    { id: 'all', label: 'All', count: groups.all.length },
  ];
  const findVehicle = (id) => mine.vehicles.find((v) => v.id === id);

  function toggleComplete(reminder) {
    const completing = !reminder.completed;
    setReminderCompleted(reminder.id, completing);
    toast.success(completing ? `"${reminder.title}" marked as completed.` : `"${reminder.title}" moved back to open reminders.`, {
      action: { label: 'Undo', onClick: () => setReminderCompleted(reminder.id, !completing) },
    });
  }

  function confirmDelete() {
    const removed = deleteReminder(toDelete.id);
    setToDelete(null);
    toast.success('Reminder deleted.', {
      action: { label: 'Undo', onClick: () => { restoreReminder(removed); toast.info('Reminder restored.'); } },
    });
  }

  if (mine.vehicles.length === 0) {
    return (
      <>
        <PageHeader title="Maintenance reminders" icon={CalendarClock} />
        <EmptyState icon={CalendarClock} title="Add a vehicle first" message="Reminders are linked to a vehicle." action={<Link to="/vehicles?new=1" className="btn btn-primary">Add a vehicle</Link>} />
      </>
    );
  }

  const list = groups[tab];

  return (
    <>
      <PageHeader
        title="Maintenance reminders"
        icon={CalendarClock}
        description="Upcoming and overdue maintenance for all your vehicles."
        actions={
          <button type="button" className="btn btn-primary" onClick={() => setEditing({})}>
            <CirclePlus size={18} aria-hidden="true" /> Add reminder
          </button>
        }
      />

      <Tabs tabs={tabs} active={tab} onChange={setTab} label="Reminder status" />
      <TabPanel id={tab}>
        {list.length === 0 ? (
          <EmptyState
            icon={tab === 'overdue' ? CircleCheck : CalendarCheck}
            title={tab === 'overdue' ? 'Nothing is overdue — great job!' : `No ${tab === 'all' ? '' : tab} reminders`}
            message={tab === 'completed' ? 'Reminders you mark as completed will appear here.' : 'Add a reminder for your next oil change, tax or insurance renewal.'}
          />
        ) : (
          <ul className="reminder-list">
            {list.map((r) => {
              const vehicle = findVehicle(r.vehicleId);
              return (
                <li key={r.id} className={`card reminder-card reminder-${REMINDER_STATUS_TONE[r.status]}`}>
                  <div className="reminder-main">
                    <div className="reminder-top">
                      <h2 className="reminder-title">{r.title}</h2>
                      <Badge tone={REMINDER_STATUS_TONE[r.status]}>{REMINDER_STATUS_LABELS[r.status]}</Badge>
                    </div>
                    <p className="muted">{vehicleName(vehicle)} · {vehicle?.registration} · {r.type}</p>
                    <p className="reminder-due">
                      <CalendarClock size={16} aria-hidden="true" />
                      {r.completed
                        ? <>Completed on {formatDate(r.completedOn)}</>
                        : <>Due {formatDate(r.dueDate)} <strong>({r.status === 'overdue' ? `${Math.abs(daysUntil(r.dueDate))} days overdue` : relativeDays(r.dueDate)})</strong></>}
                      {r.dueMileage !== '' && r.dueMileage !== undefined && (
                        <span className="reminder-km"><Gauge size={16} aria-hidden="true" /> or at {formatNumber(r.dueMileage)} km</span>
                      )}
                    </p>
                    {r.notes && <p className="small">{r.notes}</p>}
                  </div>
                  <div className="card-actions">
                    {r.completed ? (
                      <button type="button" className="btn btn-secondary btn-sm" onClick={() => toggleComplete(r)}>
                        <RotateCcw size={16} aria-hidden="true" /> Reopen
                      </button>
                    ) : (
                      <button type="button" className="btn btn-success btn-sm" onClick={() => toggleComplete(r)}>
                        <CircleCheck size={16} aria-hidden="true" /> Mark as completed
                      </button>
                    )}
                    <button type="button" className="btn btn-ghost btn-sm" onClick={() => setEditing(r)} aria-label={`Edit reminder ${r.title}`}>
                      <Pencil size={16} aria-hidden="true" /> Edit
                    </button>
                    <button type="button" className="btn btn-ghost-danger btn-sm" onClick={() => setToDelete(r)} aria-label={`Delete reminder ${r.title}`}>
                      <Trash2 size={16} aria-hidden="true" /> Delete
                    </button>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </TabPanel>

      <ReminderFormModal reminder={editing} onClose={() => setEditing(null)} onSaved={() => setTab('all')} />
      <ConfirmDialog
        open={!!toDelete}
        title="Delete this reminder?"
        message={toDelete && `"${toDelete.title}" will be removed. You can undo this for a few seconds.`}
        confirmLabel="Delete reminder"
        onConfirm={confirmDelete}
        onCancel={() => setToDelete(null)}
      />
    </>
  );
}

const EMPTY = { vehicleId: '', type: '', title: '', dueDate: '', dueMileage: '', notes: '' };

function ReminderFormModal({ reminder, onClose, onSaved }) {
  const { mine, addReminder, updateReminder } = useApp();
  const toast = useToast();
  const isEdit = !!reminder?.id;
  const form = useForm(EMPTY, validateReminder, 'reminder');

  useEffect(() => {
    if (reminder) form.reset({ ...EMPTY, ...reminder, dueMileage: String(reminder.dueMileage ?? '') });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [reminder]);

  // Choosing a type pre-fills a sensible title (less typing, recognition over recall).
  function handleTypeChange(event) {
    const type = event.target.value;
    const autoTitle = !form.values.title || REMINDER_TYPES.includes(form.values.title);
    form.setValues((prev) => ({ ...prev, type, title: autoTitle && type !== 'Custom' ? type : prev.title }));
  }

  const isPast = form.values.dueDate && form.values.dueDate < todayISO();

  const onSubmit = form.handleSubmit((values) => {
    const data = { ...values, title: values.title.trim(), dueMileage: values.dueMileage === '' ? '' : Number(values.dueMileage) };
    if (isEdit) {
      updateReminder(reminder.id, data);
      toast.success('Reminder updated.');
    } else {
      addReminder(data);
      toast.success(`Reminder "${data.title}" added for ${formatDate(data.dueDate)}.`);
      onSaved();
    }
    onClose();
  });

  const typeField = form.field('type');

  return (
    <Modal
      open={!!reminder}
      title={isEdit ? 'Edit reminder' : 'Add a reminder'}
      description="We will highlight it when it is due within 7 days or overdue."
      onClose={onClose}
      footer={
        <>
          <button type="button" className="btn btn-secondary" onClick={onClose}>Cancel</button>
          <button type="submit" form="reminder-form" className="btn btn-primary">{isEdit ? 'Save changes' : 'Add reminder'}</button>
        </>
      }
    >
      <form id="reminder-form" onSubmit={onSubmit} noValidate className="form">
        <FormAlert message={form.formAlert} />
        <div className="form-grid">
          <FormField as="select" label="Vehicle" required placeholderOption="Select vehicle" options={mine.vehicles.map((v) => ({ value: v.id, label: `${vehicleName(v)} (${v.registration})` }))} {...form.field('vehicleId')} />
          <FormField as="select" label="Reminder type" required placeholderOption="Select type" options={REMINDER_TYPES} {...typeField} onChange={handleTypeChange} />
          <FormField label="Title" required className="span-2" placeholder="e.g. Engine oil change" {...form.field('title')} />
          <FormField
            label="Due date"
            type="date"
            required
            hint={isPast ? 'This date is in the past — the reminder will appear as overdue.' : undefined}
            {...form.field('dueDate')}
          />
          <FormField label="Or due at mileage (km)" type="number" min="0" inputMode="numeric" placeholder="e.g. 70000" {...form.field('dueMileage')} />
          <FormField as="textarea" label="Notes" className="span-2" {...form.field('notes')} />
        </div>
      </form>
    </Modal>
  );
}
