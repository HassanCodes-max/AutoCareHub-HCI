// =============================================================================
// SAMPLE DATA — AutoCare Hub HCI prototype
// -----------------------------------------------------------------------------
// Everything in this file is FICTIONAL demonstration data created for the
// prototype. People, workshops, phone numbers, ratings and records are NOT real
// and must not be presented as verified facts.
//
// Dates are generated relative to "today" so that reminders always show a
// realistic mix of overdue, due-soon and upcoming items whenever the demo runs.
// =============================================================================

import { daysFromToday } from '../utils/format';

// ---- Option lists used by forms and filters (recognition rather than recall) ---

export const VEHICLE_MAKES = ['Toyota', 'Honda', 'Suzuki', 'KIA', 'Hyundai', 'Changan', 'MG', 'Nissan', 'Daihatsu', 'Other'];
export const FUEL_TYPES = ['Petrol', 'Diesel', 'Hybrid', 'Electric', 'CNG'];

export const SERVICE_TYPES = [
  'Oil Change',
  'General Service',
  'Tyre Rotation',
  'Brake Service',
  'Battery Replacement',
  'AC Service',
  'Engine Tune-up',
  'Wheel Alignment',
  'Other',
];

export const EXPENSE_CATEGORIES = ['Fuel', 'Maintenance', 'Repair', 'Parts', 'Insurance', 'Token Tax', 'Car Wash', 'Other'];

export const REMINDER_TYPES = [
  'Oil Change',
  'Tyre Rotation',
  'Brake Inspection',
  'Air Filter',
  'Battery Check',
  'Insurance Renewal',
  'Token Tax',
  'General Service',
  'Custom',
];

export const PROVIDER_CATEGORIES = ['General Service', 'Oil Change', 'Tyres', 'Batteries', 'AC Service', 'Electrical', 'Car Wash'];

export const WEEK_DAYS = [
  { value: 1, label: 'Mon' },
  { value: 2, label: 'Tue' },
  { value: 3, label: 'Wed' },
  { value: 4, label: 'Thu' },
  { value: 5, label: 'Fri' },
  { value: 6, label: 'Sat' },
  { value: 0, label: 'Sun' },
];

// ---- Demo accounts (also shown on the login screen) ---------------------------

export const DEMO_ACCOUNTS = {
  user: { email: 'demo@autocarehub.pk', password: 'Demo@123' },
  admin: { email: 'admin@autocarehub.pk', password: 'Admin@123' },
};

/** Builds a fresh copy of the full sample data set. */
export function createSeedData() {
  const d = daysFromToday;

  const users = [
    {
      id: 'usr_demo',
      name: 'Ayesha Khan',
      email: DEMO_ACCOUNTS.user.email,
      password: DEMO_ACCOUNTS.user.password, // plain text ONLY because this is a frontend demo
      role: 'user',
      status: 'active',
      phone: '+92 300 0000001',
      city: 'Islamabad',
      joined: d(-210),
      avatar: '',
      favouriteProviders: ['prv_2'],
    },
    {
      id: 'usr_admin',
      name: 'Platform Administrator',
      email: DEMO_ACCOUNTS.admin.email,
      password: DEMO_ACCOUNTS.admin.password,
      role: 'admin',
      status: 'active',
      phone: '+92 51 0000000',
      city: 'Islamabad',
      joined: d(-400),
      avatar: '',
      favouriteProviders: [],
    },
    { id: 'usr_3', name: 'Bilal Ahmed', email: 'bilal.sample@example.com', password: 'Sample@123', role: 'user', status: 'active', phone: '', city: 'Rawalpindi', joined: d(-150), avatar: '', favouriteProviders: [] },
    { id: 'usr_4', name: 'Sana Malik', email: 'sana.sample@example.com', password: 'Sample@123', role: 'user', status: 'active', phone: '', city: 'Islamabad', joined: d(-95), avatar: '', favouriteProviders: [] },
    { id: 'usr_5', name: 'Usman Raza', email: 'usman.sample@example.com', password: 'Sample@123', role: 'user', status: 'suspended', phone: '', city: 'Lahore', joined: d(-60), avatar: '', favouriteProviders: [] },
  ];

  const vehicles = [
    { id: 'veh_1', ownerId: 'usr_demo', make: 'Toyota', model: 'Corolla Altis', year: 2019, registration: 'AKX-219', fuelType: 'Petrol', mileage: 68450, color: 'White', image: '', addedOn: d(-200) },
    { id: 'veh_2', ownerId: 'usr_demo', make: 'Suzuki', model: 'Cultus VXL', year: 2021, registration: 'LEB-7834', fuelType: 'Petrol', mileage: 32100, color: 'Silver', image: '', addedOn: d(-180) },
    { id: 'veh_3', ownerId: 'usr_3', make: 'Honda', model: 'Civic', year: 2020, registration: 'RIM-4410', fuelType: 'Petrol', mileage: 54200, color: 'Black', image: '', addedOn: d(-140) },
    { id: 'veh_4', ownerId: 'usr_4', make: 'Suzuki', model: 'Alto', year: 2022, registration: 'ICT-902', fuelType: 'Petrol', mileage: 18750, color: 'Red', image: '', addedOn: d(-90) },
    { id: 'veh_5', ownerId: 'usr_5', make: 'KIA', model: 'Sportage', year: 2021, registration: 'LEC-3321', fuelType: 'Petrol', mileage: 47300, color: 'Grey', image: '', addedOn: d(-55) },
    { id: 'veh_6', ownerId: 'usr_3', make: 'Toyota', model: 'Aqua', year: 2018, registration: 'ISB-118', fuelType: 'Hybrid', mileage: 81200, color: 'Blue', image: '', addedOn: d(-120) },
  ];

  const services = [
    { id: 'srv_1', vehicleId: 'veh_1', type: 'Oil Change', date: d(-21), provider: 'GreenLine Lube Centre', description: 'Engine oil (5W-30) and oil filter replaced.', cost: 8500, mileage: 67900, expenseId: 'exp_1' },
    { id: 'srv_2', vehicleId: 'veh_1', type: 'Brake Service', date: d(-62), provider: 'Capital Auto Workshop', description: 'Front brake pads replaced, discs inspected.', cost: 12500, mileage: 66200, expenseId: 'exp_2' },
    { id: 'srv_3', vehicleId: 'veh_1', type: 'General Service', date: d(-125), provider: 'Capital Auto Workshop', description: 'Periodic service: filters, fluids top-up, inspection.', cost: 16000, mileage: 62900, expenseId: 'exp_3' },
    { id: 'srv_4', vehicleId: 'veh_2', type: 'Oil Change', date: d(-48), provider: 'GreenLine Lube Centre', description: 'Engine oil and filter changed.', cost: 6200, mileage: 31000, expenseId: 'exp_4' },
    { id: 'srv_5', vehicleId: 'veh_2', type: 'AC Service', date: d(-96), provider: 'Blue Area Car AC Clinic', description: 'AC gas refill and cabin filter cleaning.', cost: 7500, mileage: 29800, expenseId: 'exp_5' },
    { id: 'srv_6', vehicleId: 'veh_1', type: 'Tyre Rotation', date: d(-160), provider: 'Margalla Tyre & Alignment', description: 'Tyre rotation and wheel balancing.', cost: 3000, mileage: 60100, expenseId: 'exp_6' },
    { id: 'srv_7', vehicleId: 'veh_3', type: 'General Service', date: d(-30), provider: 'Capital Auto Workshop', description: 'Periodic service.', cost: 14500, mileage: 53800, expenseId: '' },
    { id: 'srv_8', vehicleId: 'veh_4', type: 'Oil Change', date: d(-15), provider: 'GreenLine Lube Centre', description: 'Oil change.', cost: 4800, mileage: 18500, expenseId: '' },
    { id: 'srv_9', vehicleId: 'veh_6', type: 'Battery Replacement', date: d(-70), provider: 'Rawal Battery House', description: 'Auxiliary battery replaced.', cost: 18000, mileage: 79900, expenseId: '' },
  ];

  const expenses = [
    { id: 'exp_1', vehicleId: 'veh_1', category: 'Maintenance', amount: 8500, date: d(-21), note: 'Oil change', serviceId: 'srv_1' },
    { id: 'exp_2', vehicleId: 'veh_1', category: 'Maintenance', amount: 12500, date: d(-62), note: 'Brake service', serviceId: 'srv_2' },
    { id: 'exp_3', vehicleId: 'veh_1', category: 'Maintenance', amount: 16000, date: d(-125), note: 'General service', serviceId: 'srv_3' },
    { id: 'exp_4', vehicleId: 'veh_2', category: 'Maintenance', amount: 6200, date: d(-48), note: 'Oil change', serviceId: 'srv_4' },
    { id: 'exp_5', vehicleId: 'veh_2', category: 'Maintenance', amount: 7500, date: d(-96), note: 'AC service', serviceId: 'srv_5' },
    { id: 'exp_6', vehicleId: 'veh_1', category: 'Maintenance', amount: 3000, date: d(-160), note: 'Tyre rotation', serviceId: 'srv_6' },
    { id: 'exp_7', vehicleId: 'veh_1', category: 'Fuel', amount: 11000, date: d(-3), note: 'Full tank', serviceId: '' },
    { id: 'exp_8', vehicleId: 'veh_1', category: 'Fuel', amount: 10500, date: d(-17), note: 'Full tank', serviceId: '' },
    { id: 'exp_9', vehicleId: 'veh_1', category: 'Fuel', amount: 10800, date: d(-40), note: 'Full tank', serviceId: '' },
    { id: 'exp_10', vehicleId: 'veh_1', category: 'Fuel', amount: 9800, date: d(-75), note: 'Full tank', serviceId: '' },
    { id: 'exp_11', vehicleId: 'veh_1', category: 'Fuel', amount: 10200, date: d(-105), note: 'Full tank', serviceId: '' },
    { id: 'exp_12', vehicleId: 'veh_2', category: 'Fuel', amount: 6500, date: d(-8), note: 'Fuel top-up', serviceId: '' },
    { id: 'exp_13', vehicleId: 'veh_2', category: 'Fuel', amount: 6200, date: d(-36), note: 'Fuel top-up', serviceId: '' },
    { id: 'exp_14', vehicleId: 'veh_2', category: 'Fuel', amount: 5900, date: d(-80), note: 'Fuel top-up', serviceId: '' },
    { id: 'exp_15', vehicleId: 'veh_1', category: 'Insurance', amount: 42000, date: d(-140), note: 'Annual comprehensive insurance', serviceId: '' },
    { id: 'exp_16', vehicleId: 'veh_2', category: 'Token Tax', amount: 4500, date: d(-110), note: 'Annual token tax', serviceId: '' },
    { id: 'exp_17', vehicleId: 'veh_1', category: 'Car Wash', amount: 1500, date: d(-10), note: 'Wash and vacuum', serviceId: '' },
    { id: 'exp_18', vehicleId: 'veh_2', category: 'Parts', amount: 3800, date: d(-55), note: 'Wiper blades and bulbs', serviceId: '' },
    { id: 'exp_19', vehicleId: 'veh_3', category: 'Fuel', amount: 12000, date: d(-6), note: 'Full tank', serviceId: '' },
    { id: 'exp_20', vehicleId: 'veh_4', category: 'Fuel', amount: 4200, date: d(-4), note: 'Fuel', serviceId: '' },
  ];

  const reminders = [
    { id: 'rem_1', vehicleId: 'veh_1', type: 'Token Tax', title: 'Annual token tax payment', dueDate: d(-3), dueMileage: '', notes: 'Pay online or at the excise office.', completed: false, completedOn: '' },
    { id: 'rem_2', vehicleId: 'veh_1', type: 'Tyre Rotation', title: 'Tyre rotation and balancing', dueDate: d(5), dueMileage: 70000, notes: '', completed: false, completedOn: '' },
    { id: 'rem_3', vehicleId: 'veh_1', type: 'Air Filter', title: 'Replace engine air filter', dueDate: d(26), dueMileage: 72000, notes: 'Dusty season — check earlier if needed.', completed: false, completedOn: '' },
    { id: 'rem_4', vehicleId: 'veh_2', type: 'Oil Change', title: 'Engine oil change', dueDate: d(14), dueMileage: 35000, notes: '', completed: false, completedOn: '' },
    { id: 'rem_5', vehicleId: 'veh_2', type: 'Insurance Renewal', title: 'Renew vehicle insurance', dueDate: d(42), dueMileage: '', notes: '', completed: false, completedOn: '' },
    { id: 'rem_6', vehicleId: 'veh_1', type: 'Brake Inspection', title: 'Brake inspection', dueDate: d(-62), dueMileage: '', notes: '', completed: true, completedOn: d(-62) },
    { id: 'rem_7', vehicleId: 'veh_3', type: 'Oil Change', title: 'Engine oil change', dueDate: d(-1), dueMileage: 55000, notes: '', completed: false, completedOn: '' },
    { id: 'rem_8', vehicleId: 'veh_4', type: 'General Service', title: 'First periodic service', dueDate: d(20), dueMileage: 20000, notes: '', completed: false, completedOn: '' },
  ];

  // Fictional workshops. Addresses use real Islamabad/Rawalpindi area names only
  // for realism; the businesses themselves do not exist.
  const providers = [
    { id: 'prv_1', name: 'Capital Auto Workshop', category: 'General Service', services: ['General Service', 'Brake Service', 'Engine Tune-up', 'Suspension'], address: 'Plot 0 (sample), I-9 Industrial Area, Islamabad', phone: '+92 51 000 0101', openTime: '09:00', closeTime: '19:00', days: [1, 2, 3, 4, 5, 6], rating: 4.6, reviews: 128, description: 'Full-service workshop for routine maintenance and mechanical repairs.' },
    { id: 'prv_2', name: 'GreenLine Lube Centre', category: 'Oil Change', services: ['Oil Change', 'Filter Replacement', 'Fluid Top-up'], address: 'Shop 0 (sample), G-9 Markaz, Islamabad', phone: '+92 51 000 0102', openTime: '08:30', closeTime: '21:00', days: [0, 1, 2, 3, 4, 5, 6], rating: 4.4, reviews: 96, description: 'Quick oil and filter changes, usually completed within 30 minutes.' },
    { id: 'prv_3', name: 'Margalla Tyre & Alignment', category: 'Tyres', services: ['Tyre Replacement', 'Wheel Alignment', 'Balancing', 'Puncture Repair'], address: 'Shop 0 (sample), F-10 Markaz, Islamabad', phone: '+92 51 000 0103', openTime: '10:00', closeTime: '20:00', days: [1, 2, 3, 4, 5, 6], rating: 4.2, reviews: 61, description: 'Tyres, computerised alignment and wheel balancing.' },
    { id: 'prv_4', name: 'Rawal Battery House', category: 'Batteries', services: ['Battery Testing', 'Battery Replacement', 'Jump Start'], address: 'Shop 0 (sample), Murree Road, Rawalpindi', phone: '+92 51 000 0104', openTime: '09:00', closeTime: '18:00', days: [1, 2, 3, 4, 5, 6], rating: 4.0, reviews: 44, description: 'Battery health checks and replacements for most car models.' },
    { id: 'prv_5', name: 'Blue Area Car AC Clinic', category: 'AC Service', services: ['AC Gas Refill', 'Compressor Repair', 'Cabin Filter'], address: 'Office 0 (sample), Blue Area, Islamabad', phone: '+92 51 000 0105', openTime: '10:00', closeTime: '19:00', days: [1, 2, 3, 4, 5], rating: 4.5, reviews: 73, description: 'Car air-conditioning diagnosis, gas refill and repairs.' },
    { id: 'prv_6', name: 'Prime Auto Electric', category: 'Electrical', services: ['Wiring', 'Lights', 'Sensors', 'Diagnostics Scan'], address: 'Shop 0 (sample), I-8 Markaz, Islamabad', phone: '+92 51 000 0106', openTime: '09:30', closeTime: '18:30', days: [1, 2, 3, 4, 5, 6], rating: 3.9, reviews: 38, description: 'Auto electrical work and OBD diagnostic scans.' },
    { id: 'prv_7', name: 'Sparkle Car Wash & Detailing', category: 'Car Wash', services: ['Wash', 'Interior Detailing', 'Polish', 'Ceramic Coating'], address: 'Shop 0 (sample), E-11 Markaz, Islamabad', phone: '+92 51 000 0107', openTime: '08:00', closeTime: '22:00', days: [0, 1, 2, 3, 4, 5, 6], rating: 4.7, reviews: 152, description: 'Washing, vacuuming and detailing services.' },
  ];

  const notifications = [
    { id: 'ntf_1', userId: 'usr_demo', type: 'service', message: 'Service record "Oil Change" was added for Toyota Corolla Altis.', date: new Date(Date.now() - 21 * 864e5).toISOString(), read: true },
    { id: 'ntf_2', userId: 'usr_demo', type: 'system', message: 'Welcome to AutoCare Hub! Start by checking your upcoming reminders.', date: new Date(Date.now() - 30 * 864e5).toISOString(), read: true },
  ];

  const activity = [
    { id: 'act_1', date: new Date(Date.now() - 2 * 36e5).toISOString(), user: 'Ayesha Khan', type: 'expense', action: 'Added a fuel expense of Rs 11,000' },
    { id: 'act_2', date: new Date(Date.now() - 26 * 36e5).toISOString(), user: 'Sana Malik', type: 'auth', action: 'Logged in' },
    { id: 'act_3', date: new Date(Date.now() - 50 * 36e5).toISOString(), user: 'Bilal Ahmed', type: 'vehicle', action: 'Updated vehicle Honda Civic (RIM-4410)' },
    { id: 'act_4', date: new Date(Date.now() - 74 * 36e5).toISOString(), user: 'Platform Administrator', type: 'admin', action: 'Suspended user Usman Raza' },
  ];

  return { users, vehicles, services, expenses, reminders, providers, notifications, activity, chat: [] };
}
