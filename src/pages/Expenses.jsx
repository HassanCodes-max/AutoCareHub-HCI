import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { CalendarDays, CirclePlus, Download, Pencil, Receipt, Search, Trash2, TrendingUp, Wallet } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { useToast } from '../components/Toast';
import Modal, { ConfirmDialog } from '../components/Modal';
import FormField, { FormAlert } from '../components/FormInput';
import StatCard from '../components/StatCard';
import { BarList, ColumnChart } from '../components/Charts';
import { EmptyState, PageHeader, Badge } from '../components/UI';
import { useForm } from '../hooks/useForm';
import { validateExpense } from '../utils/validation';
import { daysFromToday, formatCurrency, formatDate, lastMonthKeys, monthLabel, todayISO, vehicleName } from '../utils/format';
import { EXPENSE_CATEGORIES } from '../data/mockData';

const PERIODS = [
  { value: 'all', label: 'All time' },
  { value: 'month', label: 'This month' },
  { value: '90', label: 'Last 3 months' },
  { value: 'year', label: 'This year' },
];

function inPeriod(date, period) {
  if (period === 'month') return date.startsWith(todayISO().slice(0, 7));
  if (period === '90') return date >= daysFromToday(-90);
  if (period === 'year') return date.startsWith(todayISO().slice(0, 4));
  return true;
}

/** Groups records by a key and returns [{ label, value }] sorted largest first. */
function groupTotals(items, getKey) {
  const totals = {};
  items.forEach((item) => {
    const key = getKey(item);
    totals[key] = (totals[key] || 0) + item.amount;
  });
  return Object.entries(totals)
    .map(([label, value]) => ({ label, value }))
    .sort((a, b) => b.value - a.value);
}

export default function Expenses() {
  const { mine, deleteExpense, restoreExpense } = useApp();
  const toast = useToast();
  const [params, setParams] = useSearchParams();
  const [vehicleFilter, setVehicleFilter] = useState('all');
  const [category, setCategory] = useState('all');
  const [period, setPeriod] = useState('all');
  const [query, setQuery] = useState('');
  const [editing, setEditing] = useState(null);
  const [toDelete, setToDelete] = useState(null);

  useEffect(() => {
    if (params.get('new') === '1') {
      setEditing({});
      setParams({}, { replace: true });
    }
  }, [params, setParams]);

  const findVehicle = (id) => mine.vehicles.find((v) => v.id === id);

  // Vehicle + category filters apply to everything (summary, charts, table).
  const base = mine.expenses.filter(
    (e) => (vehicleFilter === 'all' || e.vehicleId === vehicleFilter) && (category === 'all' || e.category === category),
  );
  const q = query.trim().toLowerCase();
  const filtered = base
    .filter((e) => inPeriod(e.date, period))
    .filter((e) => !q || `${e.note} ${e.category}`.toLowerCase().includes(q))
    .sort((a, b) => b.date.localeCompare(a.date));

  const total = filtered.reduce((s, e) => s + e.amount, 0);
  const thisMonth = base.filter((e) => inPeriod(e.date, 'month')).reduce((s, e) => s + e.amount, 0);
  const months = lastMonthKeys(6);
  const monthly = months.map((key) => ({
    label: monthLabel(key),
    value: base.filter((e) => e.date.startsWith(key)).reduce((s, e) => s + e.amount, 0),
  }));
  const average = Math.round(monthly.reduce((s, m) => s + m.value, 0) / months.length);
  const byCategory = groupTotals(filtered, (e) => e.category);
  const byVehicle = groupTotals(filtered, (e) => vehicleName(findVehicle(e.vehicleId)));

  function confirmDelete() {
    const expense = deleteExpense(toDelete.id);
    setToDelete(null);
    toast.success('Expense deleted.', {
      action: { label: 'Undo', onClick: () => { restoreExpense(expense); toast.info('Expense restored.'); } },
    });
  }

  /** Builds a CSV file in the browser and downloads it (no server needed). */
  function downloadCsv() {
    const rows = [['Date', 'Vehicle', 'Registration', 'Category', 'Note', 'Amount (PKR)']];
    filtered.forEach((e) => {
      const v = findVehicle(e.vehicleId);
      rows.push([e.date, vehicleName(v), v?.registration || '', e.category, e.note || '', e.amount]);
    });
    const csv = rows.map((r) => r.map((cell) => `"${String(cell).replaceAll('"', '""')}"`).join(',')).join('\n');
    const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv' }));
    const link = document.createElement('a');
    link.href = url;
    link.download = `autocare-expenses-${todayISO()}.csv`;
    link.click();
    URL.revokeObjectURL(url);
    toast.success(`Report downloaded with ${filtered.length} expenses.`);
  }

  if (mine.vehicles.length === 0) {
    return (
      <>
        <PageHeader title="Expenses & reports" icon={Receipt} />
        <EmptyState icon={Receipt} title="Add a vehicle first" message="Expenses are recorded per vehicle." action={<Link to="/vehicles?new=1" className="btn btn-primary">Add a vehicle</Link>} />
      </>
    );
  }

  return (
    <>
      <PageHeader
        title="Expenses & reports"
        icon={Receipt}
        description="Track running costs by month, category and vehicle."
        actions={
          <>
            <button type="button" className="btn btn-secondary" onClick={downloadCsv} disabled={filtered.length === 0}>
              <Download size={18} aria-hidden="true" /> Download CSV
            </button>
            <button type="button" className="btn btn-primary" onClick={() => setEditing({})}>
              <CirclePlus size={18} aria-hidden="true" /> Add expense
            </button>
          </>
        }
      />

      {/* Filters sit in one row above the charts so their effect is easy to see. */}
      <div className="toolbar">
        <div className="field-inline">
          <label htmlFor="exp-vehicle">Vehicle</label>
          <select id="exp-vehicle" className="input" value={vehicleFilter} onChange={(e) => setVehicleFilter(e.target.value)}>
            <option value="all">All vehicles</option>
            {mine.vehicles.map((v) => <option key={v.id} value={v.id}>{vehicleName(v)}</option>)}
          </select>
        </div>
        <div className="field-inline">
          <label htmlFor="exp-category">Category</label>
          <select id="exp-category" className="input" value={category} onChange={(e) => setCategory(e.target.value)}>
            <option value="all">All categories</option>
            {EXPENSE_CATEGORIES.map((c) => <option key={c}>{c}</option>)}
          </select>
        </div>
        <div className="field-inline">
          <label htmlFor="exp-period">Period</label>
          <select id="exp-period" className="input" value={period} onChange={(e) => setPeriod(e.target.value)}>
            {PERIODS.map((p) => <option key={p.value} value={p.value}>{p.label}</option>)}
          </select>
        </div>
      </div>

      <section className="stat-grid" aria-label="Expense summary">
        <StatCard icon={Wallet} label={`Total (${PERIODS.find((p) => p.value === period).label.toLowerCase()})`} value={formatCurrency(total)} hint={`${filtered.length} transactions`} />
        <StatCard icon={CalendarDays} label="This month" value={formatCurrency(thisMonth)} tone="accent" />
        <StatCard icon={TrendingUp} label="Monthly average (6 months)" value={formatCurrency(average)} tone="warning" />
        <StatCard icon={Receipt} label="Largest category" value={byCategory[0]?.label || '—'} hint={byCategory[0] ? formatCurrency(byCategory[0].value) : ''} tone="primary" />
      </section>

      <div className="chart-grid">
        <div className="card">
          <ColumnChart title="Monthly expenses" description="Last 6 months, amounts in Rs" data={monthly} formatValue={formatCurrency} />
        </div>
        <div className="card">
          <BarList title="By category" description="Selected period" data={byCategory} formatValue={formatCurrency} />
        </div>
        <div className="card">
          <BarList title="By vehicle" description="Selected period" data={byVehicle} formatValue={formatCurrency} />
        </div>
      </div>

      <section className="card table-card" aria-labelledby="tx-title">
        <div className="card-head card-head-pad">
          <h2 id="tx-title" className="card-title">Transactions</h2>
          <div className="search-box search-box-sm">
            <Search size={16} aria-hidden="true" />
            <label htmlFor="exp-search" className="sr-only">Search transactions</label>
            <input id="exp-search" type="search" className="input" placeholder="Search notes" value={query} onChange={(e) => setQuery(e.target.value)} />
          </div>
        </div>
        {filtered.length === 0 ? (
          <EmptyState icon={Search} title="No expenses found" message="No expenses match the selected filters." />
        ) : (
          <table className="table table-responsive">
            <caption className="sr-only">Expense transactions</caption>
            <thead>
              <tr>
                <th scope="col">Date</th>
                <th scope="col">Category</th>
                <th scope="col">Vehicle</th>
                <th scope="col">Note</th>
                <th scope="col" className="num">Amount</th>
                <th scope="col"><span className="sr-only">Actions</span></th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((e) => (
                <tr key={e.id}>
                  <td data-label="Date">{formatDate(e.date)}</td>
                  <td data-label="Category"><Badge tone="neutral">{e.category}</Badge></td>
                  <td data-label="Vehicle">{vehicleName(findVehicle(e.vehicleId))}</td>
                  <td data-label="Note">{e.note || '—'}{e.serviceId && <span className="cell-sub">Linked to a service record</span>}</td>
                  <td data-label="Amount" className="num"><strong>{formatCurrency(e.amount)}</strong></td>
                  <td className="row-actions">
                    <button type="button" className="icon-btn" aria-label={`Edit ${e.category} expense of ${formatCurrency(e.amount)}`} onClick={() => setEditing(e)}>
                      <Pencil size={18} aria-hidden="true" />
                    </button>
                    <button type="button" className="icon-btn icon-btn-danger" aria-label={`Delete ${e.category} expense of ${formatCurrency(e.amount)}`} onClick={() => setToDelete(e)}>
                      <Trash2 size={18} aria-hidden="true" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </section>

      <ExpenseFormModal expense={editing} onClose={() => setEditing(null)} />
      <ConfirmDialog
        open={!!toDelete}
        title="Delete this expense?"
        message={toDelete && `${toDelete.category} expense of ${formatCurrency(toDelete.amount)} on ${formatDate(toDelete.date)} will be removed.${toDelete.serviceId ? ' The linked service record will be kept.' : ''}`}
        confirmLabel="Delete expense"
        onConfirm={confirmDelete}
        onCancel={() => setToDelete(null)}
      />
    </>
  );
}

const EMPTY = { vehicleId: '', category: '', amount: '', date: '', note: '' };

function ExpenseFormModal({ expense, onClose }) {
  const { mine, addExpense, updateExpense } = useApp();
  const toast = useToast();
  const isEdit = !!expense?.id;
  const form = useForm(EMPTY, validateExpense, 'expense');

  useEffect(() => {
    if (expense) {
      form.reset({
        ...EMPTY,
        date: todayISO(),
        vehicleId: mine.vehicles.length === 1 ? mine.vehicles[0].id : '', // sensible default
        ...expense,
        amount: String(expense.amount ?? ''),
      });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [expense]);

  const onSubmit = form.handleSubmit((values) => {
    if (isEdit) {
      updateExpense(expense.id, values);
      toast.success('Expense updated.');
    } else {
      addExpense(values);
      toast.success(`Expense of ${formatCurrency(values.amount)} added.`);
    }
    onClose();
  });

  return (
    <Modal
      open={!!expense}
      title={isEdit ? 'Edit expense' : 'Add an expense'}
      description="Fields marked * are required."
      onClose={onClose}
      footer={
        <>
          <button type="button" className="btn btn-secondary" onClick={onClose}>Cancel</button>
          <button type="submit" form="expense-form" className="btn btn-primary">{isEdit ? 'Save changes' : 'Add expense'}</button>
        </>
      }
    >
      <form id="expense-form" onSubmit={onSubmit} noValidate className="form">
        <FormAlert message={form.formAlert} />
        <div className="form-grid">
          <FormField as="select" label="Vehicle" required placeholderOption="Select vehicle" options={mine.vehicles.map((v) => ({ value: v.id, label: `${vehicleName(v)} (${v.registration})` }))} {...form.field('vehicleId')} />
          <FormField as="select" label="Category" required placeholderOption="Select category" options={EXPENSE_CATEGORIES} {...form.field('category')} />
          <FormField label="Amount (Rs)" type="number" min="1" inputMode="numeric" required placeholder="e.g. 5000" {...form.field('amount')} />
          <FormField label="Date" type="date" required max={todayISO()} {...form.field('date')} />
          <FormField label="Note" className="span-2" placeholder="e.g. Full tank" {...form.field('note')} />
        </div>
      </form>
    </Modal>
  );
}
