// Business rules that turn raw reminder data into the statuses users see.
import { daysUntil } from './format';

export const DUE_SOON_DAYS = 7;

/**
 * Reminder status:
 *  - completed: the user marked it done
 *  - overdue:   due date has passed
 *  - due-soon:  due within the next 7 days
 *  - upcoming:  due later
 */
export function getReminderStatus(reminder) {
  if (reminder.completed) return 'completed';
  const days = daysUntil(reminder.dueDate);
  if (days < 0) return 'overdue';
  if (days <= DUE_SOON_DAYS) return 'due-soon';
  return 'upcoming';
}

export const REMINDER_STATUS_LABELS = {
  completed: 'Completed',
  overdue: 'Overdue',
  'due-soon': 'Due soon',
  upcoming: 'Upcoming',
};

// Status colours follow real-world conventions: red = act now, amber = attention, green = fine.
export const REMINDER_STATUS_TONE = {
  completed: 'success',
  overdue: 'danger',
  'due-soon': 'warning',
  upcoming: 'info',
};

/** Overall vehicle health derived from its open reminders. */
export function getVehicleHealth(vehicleId, reminders) {
  const open = reminders.filter((r) => r.vehicleId === vehicleId && !r.completed);
  const statuses = open.map(getReminderStatus);
  if (statuses.includes('overdue')) return { tone: 'danger', label: 'Maintenance overdue' };
  if (statuses.includes('due-soon')) return { tone: 'warning', label: 'Service due soon' };
  return { tone: 'success', label: 'Up to date' };
}

/** Open reminders sorted by due date (soonest first). */
export function sortByDueDate(reminders) {
  return [...reminders].sort((a, b) => a.dueDate.localeCompare(b.dueDate));
}
