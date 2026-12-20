// =============================================================================
// SIMULATED AI Vehicle Care Assistant
// -----------------------------------------------------------------------------
// This is NOT a real AI model. It is a simple rule-based responder: it looks for
// keywords in the question and returns prepared, general maintenance guidance.
// Some answers are personalised using the user's own sample data (vehicles,
// reminders, expenses). All guidance is general information only.
// =============================================================================

import { formatCurrency, formatDate, formatNumber, relativeDays, vehicleName } from './format';
import { getReminderStatus, sortByDueDate } from './maintenance';

export const SUGGESTED_QUESTIONS = [
  'When should I change my engine oil?',
  'What does a check-engine warning mean?',
  'How often should I check tyre pressure?',
  'What maintenance is recommended for my vehicle?',
  'What reminders do I have coming up?',
  'How much have I spent on my vehicles?',
];

export const DISCLAIMER =
  'AutoCare Assistant gives general information only. It cannot inspect your vehicle. For warning lights, unusual noises or safety concerns, consult a qualified mechanic.';

// Dashboard warning-light quick reference (red = stop, amber = check soon, green/blue = information).
export const WARNING_LIGHTS = [
  { name: 'Engine temperature', severity: 'danger', icon: 'Thermometer', meaning: 'Engine is overheating.', action: 'Stop safely, switch off the engine and let it cool. Do not open a hot radiator cap.' },
  { name: 'Oil pressure', severity: 'danger', icon: 'Droplet', meaning: 'Oil pressure is too low.', action: 'Stop as soon as it is safe and check the oil level. Driving on may damage the engine.' },
  { name: 'Brake system', severity: 'danger', icon: 'Disc', meaning: 'Handbrake is on, or brake fluid/system problem.', action: 'Release the handbrake. If it stays on, have the brakes checked before driving further.' },
  { name: 'Battery / charging', severity: 'danger', icon: 'BatteryWarning', meaning: 'The battery is not being charged.', action: 'Turn off non-essential electrics and visit a workshop soon.' },
  { name: 'Check engine', severity: 'warning', icon: 'Cog', meaning: 'Engine management system detected a fault.', action: 'Book a diagnostic scan soon. If it flashes, reduce speed and get help immediately.' },
  { name: 'Tyre pressure (TPMS)', severity: 'warning', icon: 'Gauge', meaning: 'One or more tyres may be under-inflated.', action: 'Check and correct tyre pressures when the tyres are cold.' },
  { name: 'ABS', severity: 'warning', icon: 'CircleAlert', meaning: 'Anti-lock braking system fault.', action: 'Normal brakes still work, but have ABS checked soon.' },
  { name: 'Low fuel', severity: 'info', icon: 'Fuel', meaning: 'Fuel level is low.', action: 'Refuel at the next convenient station.' },
];

// ---- Prepared general answers (keyword → answer) ------------------------------

const RULES = [
  {
    keywords: ['smoke', 'fire', 'burning smell', 'brake fail', 'brakes failed', 'accident', 'steering locked'],
    answer: () =>
      '⚠ This sounds like a possible safety emergency.\n' +
      '• Stop the vehicle safely as soon as possible and switch off the engine.\n' +
      '• Move everyone away from the vehicle if there is smoke or fire.\n' +
      '• In Pakistan you can call Rescue 1122 for emergencies.\n' +
      '• Do not drive the vehicle again until a qualified mechanic has inspected it.',
  },
  {
    keywords: ['oil', 'lubricant'],
    answer: () =>
      'Engine oil change — general guidance:\n' +
      '• Conventional/mineral oil is commonly changed every 3,000–5,000 km.\n' +
      '• Synthetic oil often lasts 7,500–10,000 km.\n' +
      '• Change it at least every 6 months even if you drive less.\n' +
      '• Replace the oil filter at every oil change.\n' +
      'Always follow the interval in your owner\'s manual — it varies by engine. Tip: add an "Oil Change" reminder so AutoCare Hub can remind you.',
  },
  {
    keywords: ['check engine', 'check-engine', 'engine light', 'engine warning', 'mil light'],
    answer: () =>
      'The check-engine light means the engine management system has detected a fault. Common causes include:\n' +
      '• A loose fuel cap\n• A faulty oxygen sensor\n• Spark plug or ignition coil problems\n• Catalytic converter issues\n' +
      'A steady light: book a diagnostic (OBD) scan soon. A flashing light: reduce speed and get professional help immediately, as it can indicate a serious misfire.',
  },
  {
    keywords: ['tyre', 'tire', 'pressure', 'psi', 'puncture'],
    answer: () =>
      'Tyre pressure — general guidance:\n' +
      '• Check pressure at least once a month and before long journeys.\n' +
      '• Check when tyres are cold (before driving or after a few hours parked).\n' +
      '• Use the pressure printed on the driver door frame or in the manual — many cars use roughly 30–35 psi.\n' +
      '• Rotate tyres about every 10,000 km for even wear.\n' +
      'Under-inflated tyres wear faster, increase fuel use and reduce grip.',
  },
  {
    keywords: ['brake', 'braking', 'squeal', 'grinding'],
    answer: () =>
      'Brakes — general guidance:\n' +
      '• Have brake pads inspected roughly every 10,000–20,000 km.\n' +
      '• Squealing can mean worn pads; grinding often means pads are fully worn — get it checked quickly.\n' +
      '• A soft or spongy pedal can indicate air or low fluid in the system.\n' +
      'Brakes are safety-critical: if anything feels wrong, consult a mechanic before driving further.',
  },
  {
    keywords: ['battery', 'start', 'starting', 'crank'],
    answer: () =>
      'Battery — general guidance:\n' +
      '• Car batteries typically last 2–4 years, often less in hot climates.\n' +
      '• Slow cranking, dim lights or a battery warning light are common signs of weakness.\n' +
      '• Keep terminals clean and tight.\n' +
      'Many workshops can test battery health quickly before it fails completely.',
  },
  {
    keywords: ['overheat', 'temperature', 'coolant', 'radiator'],
    answer: () =>
      'Overheating and coolant:\n' +
      '• If the temperature gauge is high, stop safely and switch off the engine.\n' +
      '• Never open the radiator cap while the engine is hot.\n' +
      '• Check the coolant level only when the engine is cold.\n' +
      '• Coolant is commonly replaced every 40,000–60,000 km — check your manual.',
  },
  {
    keywords: ['air filter', 'filter', 'dust'],
    answer: () =>
      'Air filter — general guidance:\n' +
      '• The engine air filter is commonly replaced every 15,000–20,000 km.\n' +
      '• In dusty conditions, check it more often.\n' +
      '• A clogged filter can reduce performance and fuel efficiency.\n' +
      'The cabin (AC) filter is separate and also needs periodic cleaning or replacement.',
  },
  {
    keywords: ['ac ', 'air condition', 'cooling', 'a/c'],
    answer: () =>
      'Car air-conditioning:\n' +
      '• Weak cooling can mean low refrigerant gas, a dirty cabin filter or a compressor problem.\n' +
      '• Run the AC for a few minutes every week, even in winter, to keep seals lubricated.\n' +
      '• Have the system checked before summer.',
  },
  {
    keywords: ['spark plug', 'misfire', 'timing belt', 'transmission', 'gear'],
    answer: () =>
      'Engine and drivetrain parts:\n' +
      '• Standard spark plugs are often replaced every 20,000–40,000 km; iridium plugs last longer.\n' +
      '• Timing belts are usually replaced every 60,000–100,000 km — a broken belt can seriously damage the engine.\n' +
      '• Transmission fluid intervals vary widely by gearbox type.\n' +
      'These intervals differ by model, so please confirm with your owner\'s manual or a mechanic.',
  },
  {
    keywords: ['warning light', 'dashboard light', 'symbol', 'indicator'],
    answer: () =>
      'Dashboard warning lights use colours like traffic lights:\n' +
      '• Red — stop safely as soon as possible (e.g. temperature, oil pressure, brakes).\n' +
      '• Amber/yellow — check soon (e.g. check engine, tyre pressure, ABS).\n' +
      '• Green/blue — information only (e.g. headlights on).\n' +
      'See the "Warning lights guide" panel on this page for common lights and what to do.',
  },
  {
    keywords: ['hello', 'hi ', 'salam', 'assalam', 'hey'],
    answer: () => 'Hello! Ask me about oil changes, tyres, brakes, batteries, warning lights, or your own reminders and expenses.',
  },
  {
    keywords: ['thank', 'thanks', 'shukriya'],
    answer: () => 'You are welcome! Drive safely. Remember to keep your service records up to date.',
  },
];

// ---- Answers that use the user's own data -------------------------------------

function myVehicleAdvice({ vehicles, services }) {
  if (vehicles.length === 0) {
    return 'You have not added any vehicles yet. Add a vehicle on the Vehicles page and I can give suggestions based on its mileage and service history.';
  }
  const lines = vehicles.map((vehicle) => {
    const history = services
      .filter((s) => s.vehicleId === vehicle.id)
      .sort((a, b) => b.date.localeCompare(a.date));
    const lastOil = history.find((s) => s.type === 'Oil Change');
    const age = new Date().getFullYear() - Number(vehicle.year);
    const tips = [];
    if (!lastOil) tips.push('no oil change recorded yet — consider booking one');
    else if (vehicle.mileage - (lastOil.mileage || 0) > 4500) tips.push(`about ${formatNumber(vehicle.mileage - lastOil.mileage)} km since the last oil change — it may be due`);
    else tips.push(`last oil change on ${formatDate(lastOil.date)}`);
    if (vehicle.mileage > 60000) tips.push('at this mileage, check spark plugs, coolant and the timing belt schedule');
    if (age >= 3) tips.push('vehicles over 3 years old benefit from a yearly battery test');
    return `• ${vehicleName(vehicle)} (${vehicle.registration}, ${formatNumber(vehicle.mileage)} km): ${tips.join('; ')}.`;
  });
  return `Based on your sample records, here are suggestions:\n${lines.join('\n')}\nThese are general suggestions — your owner's manual and mechanic have the final word.`;
}

function upcomingReminders({ reminders, vehicles }) {
  const open = sortByDueDate(reminders.filter((r) => !r.completed)).slice(0, 5);
  if (open.length === 0) return 'You have no open reminders. You can add one on the Reminders page.';
  const lines = open.map((r) => {
    const vehicle = vehicles.find((v) => v.id === r.vehicleId);
    const status = getReminderStatus(r) === 'overdue' ? 'OVERDUE' : 'due';
    return `• ${r.title} — ${vehicleName(vehicle)} — ${status} ${relativeDays(r.dueDate)} (${formatDate(r.dueDate)})`;
  });
  return `Your next reminders:\n${lines.join('\n')}\nOpen the Reminders page to mark items as completed.`;
}

function spendingSummary({ expenses }) {
  if (expenses.length === 0) return 'You have not recorded any expenses yet.';
  const total = expenses.reduce((sum, e) => sum + Number(e.amount), 0);
  const byCategory = {};
  expenses.forEach((e) => {
    byCategory[e.category] = (byCategory[e.category] || 0) + Number(e.amount);
  });
  const top = Object.entries(byCategory).sort((a, b) => b[1] - a[1]).slice(0, 3);
  return (
    `You have recorded ${expenses.length} expenses totalling ${formatCurrency(total)}.\nTop categories:\n` +
    top.map(([cat, amount]) => `• ${cat}: ${formatCurrency(amount)}`).join('\n') +
    '\nSee the Expenses page for monthly charts and a downloadable CSV report.'
  );
}

/**
 * Returns a reply for the given question.
 * `userData` = { vehicles, services, reminders, expenses } for the logged-in user.
 */
export function getAssistantReply(question, userData) {
  const text = ` ${question.toLowerCase()} `;

  // Personalised answers first (they refer to "my"/"I").
  if (/(my|our) (car|vehicle|vehicles|cars)|recommend|what maintenance/.test(text)) return myVehicleAdvice(userData);
  if (/reminder|\bdue\b|upcoming|coming up/.test(text)) return upcomingReminders(userData);
  if (/spent|spend|expense|how much (have|did) i/.test(text)) return spendingSummary(userData);

  const rule = RULES.find((r) => r.keywords.some((keyword) => text.includes(keyword)));
  if (rule) return rule.answer(userData);

  return (
    'I am a simple demonstration assistant, so I can only answer common maintenance questions. Try asking about:\n' +
    '• Engine oil changes\n• Tyre pressure\n• Brakes or battery\n• Dashboard warning lights\n• Your upcoming reminders or spending\n' +
    'For anything specific to your vehicle, please consult a qualified mechanic.'
  );
}
