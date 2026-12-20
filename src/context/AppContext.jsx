// =============================================================================
// AppContext — the single place where AutoCare Hub keeps its data.
// -----------------------------------------------------------------------------
// * Each collection (vehicles, services, ...) is React state that is copied to
//   LocalStorage whenever it changes, so changes survive a page refresh.
// * Pages never touch LocalStorage directly; they call the actions below.
// * There is NO server: authentication and roles are simulated in the browser.
// =============================================================================

import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { createSeedData } from '../data/mockData';
import { clearAppData, clearSession, loadData, loadSession, saveData, saveSession } from '../utils/storage';
import { createId, todayISO } from '../utils/format';

const AppContext = createContext(null);

// The sample data is created once and shared by all the useState initialisers.
let seedCache = null;
const seed = () => (seedCache ??= createSeedData());

const prefersDark = () => typeof window !== 'undefined' && window.matchMedia?.('(prefers-color-scheme: dark)').matches;

export const DEFAULT_SETTINGS = {
  theme: prefersDark() ? 'dark' : 'light',
  textSize: 'normal', // normal | large | xlarge
  reduceMotion: false,
  voice: false, // voice assistance demonstration
  shortcuts: true, // single-key keyboard shortcuts
  notifyReminders: true,
  notifyUpdates: true,
  notifyEmail: false, // simulated only — no e-mail is ever sent
};

/** useState that is automatically saved to LocalStorage. */
function usePersistentState(key, getInitial) {
  const [value, setValue] = useState(() => loadData(key, getInitial()));
  useEffect(() => {
    saveData(key, value);
  }, [key, value]);
  return [value, setValue];
}

/** Generic create / update / delete helpers for one list of records. */
function useCollection(key, idPrefix) {
  const [items, setItems] = usePersistentState(key, () => seed()[key]);
  return {
    items,
    setItems,
    add(data) {
      const record = { ...data, id: createId(idPrefix) };
      setItems((prev) => [record, ...prev]);
      return record;
    },
    update(id, changes) {
      setItems((prev) => prev.map((item) => (item.id === id ? { ...item, ...changes } : item)));
    },
    remove(id) {
      setItems((prev) => prev.filter((item) => item.id !== id));
    },
    /** Puts previously deleted records back (used by "Undo"). */
    restore(records) {
      setItems((prev) => [...records, ...prev]);
    },
  };
}

export function AppProvider({ children }) {
  const users = useCollection('users', 'usr');
  const vehicles = useCollection('vehicles', 'veh');
  const services = useCollection('services', 'srv');
  const expenses = useCollection('expenses', 'exp');
  const reminders = useCollection('reminders', 'rem');
  const providers = useCollection('providers', 'prv');
  const notifications = useCollection('notifications', 'ntf');
  const [activity, setActivity] = usePersistentState('activity', () => seed().activity);
  const [chat, setChat] = usePersistentState('chat', () => []);
  const [settings, setSettings] = usePersistentState('settings', () => DEFAULT_SETTINGS);
  const [sessionUserId, setSessionUserId] = useState(() => loadSession());

  const currentUser = users.items.find((u) => u.id === sessionUserId) || null;

  // ---- Apply display settings to the <html> element ---------------------------
  useEffect(() => {
    const root = document.documentElement;
    root.dataset.theme = settings.theme;
    root.dataset.textSize = settings.textSize;
    root.dataset.reduceMotion = String(settings.reduceMotion);
  }, [settings.theme, settings.textSize, settings.reduceMotion]);

  // ---- Data that belongs to the logged-in user --------------------------------
  const mine = useMemo(() => {
    if (!currentUser) return { vehicles: [], services: [], expenses: [], reminders: [], notifications: [] };
    const myVehicles = vehicles.items.filter((v) => v.ownerId === currentUser.id);
    const ids = new Set(myVehicles.map((v) => v.id));
    return {
      vehicles: myVehicles,
      services: services.items.filter((s) => ids.has(s.vehicleId)),
      expenses: expenses.items.filter((e) => ids.has(e.vehicleId)),
      reminders: reminders.items.filter((r) => ids.has(r.vehicleId)),
      notifications: notifications.items.filter((n) => n.userId === currentUser.id),
    };
  }, [currentUser, vehicles.items, services.items, expenses.items, reminders.items, notifications.items]);

  // ---- Helpers -----------------------------------------------------------------
  function logActivity(type, action, userName = currentUser?.name || 'Guest') {
    const entry = { id: createId('act'), date: new Date().toISOString(), user: userName, type, action };
    setActivity((prev) => [entry, ...prev].slice(0, 60));
  }

  function notify(type, message) {
    if (!currentUser) return;
    // Respect the user's notification preferences (Settings page).
    if (type === 'service' && !settings.notifyUpdates) return;
    notifications.add({ userId: currentUser.id, type, message, date: new Date().toISOString(), read: false });
  }

  // ---- Authentication (simulated) ----------------------------------------------
  function login(email, password, remember) {
    const user = users.items.find((u) => u.email.toLowerCase() === email.trim().toLowerCase());
    if (!user || user.password !== password) {
      return { ok: false, error: 'Email or password is incorrect. Check both and try again.' };
    }
    if (user.status === 'suspended') {
      return { ok: false, error: 'This account has been suspended. Please contact the administrator.' };
    }
    saveSession(user.id, remember);
    setSessionUserId(user.id);
    users.update(user.id, { lastLogin: new Date().toISOString() });
    logActivity('auth', 'Logged in', user.name);
    return { ok: true, user };
  }

  function signup({ name, email, password }) {
    const exists = users.items.some((u) => u.email.toLowerCase() === email.trim().toLowerCase());
    if (exists) return { ok: false, error: 'An account with this email already exists. Try logging in instead.' };
    const user = users.add({
      name: name.trim(),
      email: email.trim().toLowerCase(),
      password,
      role: 'user',
      status: 'active',
      phone: '',
      city: '',
      joined: todayISO(),
      avatar: '',
      favouriteProviders: [],
    });
    saveSession(user.id, true);
    setSessionUserId(user.id);
    notifications.add({ userId: user.id, type: 'system', message: 'Welcome to AutoCare Hub! Add your first vehicle to get started.', date: new Date().toISOString(), read: false });
    logActivity('auth', 'Created an account', user.name);
    return { ok: true, user };
  }

  function logout() {
    clearSession();
    setSessionUserId(null);
  }

  function updateProfile(changes) {
    users.update(currentUser.id, changes);
    logActivity('profile', 'Updated profile details');
  }

  function changePassword(currentPassword, newPassword) {
    if (currentUser.password !== currentPassword) return { ok: false, error: 'Current password is incorrect.' };
    users.update(currentUser.id, { password: newPassword });
    logActivity('profile', 'Changed password');
    return { ok: true };
  }

  function toggleFavouriteProvider(providerId) {
    const list = currentUser.favouriteProviders || [];
    const next = list.includes(providerId) ? list.filter((id) => id !== providerId) : [...list, providerId];
    users.update(currentUser.id, { favouriteProviders: next });
    return next.includes(providerId);
  }

  // ---- Vehicles ----------------------------------------------------------------
  function addVehicle(data) {
    const vehicle = vehicles.add({ ...data, ownerId: currentUser.id, addedOn: todayISO() });
    logActivity('vehicle', `Added vehicle ${data.make} ${data.model} (${data.registration})`);
    return vehicle;
  }

  function updateVehicle(id, changes) {
    vehicles.update(id, changes);
    logActivity('vehicle', `Updated vehicle ${changes.make} ${changes.model}`);
  }

  /** Deletes a vehicle AND its linked records. Returns a snapshot for "Undo". */
  function deleteVehicle(id) {
    const snapshot = {
      vehicle: vehicles.items.find((v) => v.id === id),
      services: services.items.filter((s) => s.vehicleId === id),
      expenses: expenses.items.filter((e) => e.vehicleId === id),
      reminders: reminders.items.filter((r) => r.vehicleId === id),
    };
    vehicles.remove(id);
    services.setItems((prev) => prev.filter((s) => s.vehicleId !== id));
    expenses.setItems((prev) => prev.filter((e) => e.vehicleId !== id));
    reminders.setItems((prev) => prev.filter((r) => r.vehicleId !== id));
    logActivity('vehicle', `Deleted vehicle ${snapshot.vehicle.make} ${snapshot.vehicle.model}`);
    return snapshot;
  }

  function restoreVehicle(snapshot) {
    vehicles.restore([snapshot.vehicle]);
    services.restore(snapshot.services);
    expenses.restore(snapshot.expenses);
    reminders.restore(snapshot.reminders);
    logActivity('vehicle', `Restored vehicle ${snapshot.vehicle.make} ${snapshot.vehicle.model}`);
  }

  /** Keeps the vehicle odometer up to date when a newer reading is recorded. */
  function syncMileage(vehicleId, mileage) {
    const vehicle = vehicles.items.find((v) => v.id === vehicleId);
    if (vehicle && Number(mileage) > Number(vehicle.mileage)) vehicles.update(vehicleId, { mileage: Number(mileage) });
  }

  // ---- Service records -----------------------------------------------------------
  function addService(data, { createExpense }) {
    const serviceId = createId('srv');
    let expenseId = '';
    if (createExpense && Number(data.cost) > 0) {
      expenseId = expenses.add({ vehicleId: data.vehicleId, category: 'Maintenance', amount: Number(data.cost), date: data.date, note: data.type, serviceId }).id;
    }
    const record = { ...data, id: serviceId, cost: Number(data.cost), mileage: data.mileage === '' ? '' : Number(data.mileage), expenseId };
    services.setItems((prev) => [record, ...prev]);
    syncMileage(data.vehicleId, data.mileage);
    const vehicle = vehicles.items.find((v) => v.id === data.vehicleId);
    notify('service', `Service record "${data.type}" was added for ${vehicle?.make} ${vehicle?.model}.`);
    logActivity('service', `Added service record "${data.type}"`);
    return record;
  }

  function updateService(id, data) {
    const record = { ...data, cost: Number(data.cost), mileage: data.mileage === '' ? '' : Number(data.mileage) };
    services.update(id, record);
    // Keep the linked expense consistent with the edited service.
    const existing = services.items.find((s) => s.id === id);
    if (existing?.expenseId) {
      expenses.update(existing.expenseId, { vehicleId: data.vehicleId, amount: Number(data.cost), date: data.date, note: data.type });
    }
    syncMileage(data.vehicleId, data.mileage);
    logActivity('service', `Updated service record "${data.type}"`);
  }

  function deleteService(id) {
    const record = services.items.find((s) => s.id === id);
    const linkedExpense = expenses.items.find((e) => e.id === record.expenseId);
    services.remove(id);
    if (linkedExpense) expenses.remove(linkedExpense.id);
    logActivity('service', `Deleted service record "${record.type}"`);
    return { record, linkedExpense };
  }

  function restoreService({ record, linkedExpense }) {
    services.restore([record]);
    if (linkedExpense) expenses.restore([linkedExpense]);
  }

  // ---- Expenses ------------------------------------------------------------------
  function addExpense(data) {
    const expense = expenses.add({ ...data, amount: Number(data.amount), serviceId: '' });
    logActivity('expense', `Added a ${data.category.toLowerCase()} expense of Rs ${Number(data.amount).toLocaleString('en-PK')}`);
    return expense;
  }

  function updateExpense(id, data) {
    expenses.update(id, { ...data, amount: Number(data.amount) });
    logActivity('expense', 'Updated an expense');
  }

  function deleteExpense(id) {
    const expense = expenses.items.find((e) => e.id === id);
    expenses.remove(id);
    logActivity('expense', `Deleted a ${expense.category.toLowerCase()} expense`);
    return expense;
  }

  // ---- Reminders -----------------------------------------------------------------
  function addReminder(data) {
    const reminder = reminders.add({ ...data, completed: false, completedOn: '' });
    logActivity('reminder', `Added reminder "${data.title}"`);
    return reminder;
  }

  function setReminderCompleted(id, completed) {
    reminders.update(id, { completed, completedOn: completed ? todayISO() : '' });
    const reminder = reminders.items.find((r) => r.id === id);
    if (completed) logActivity('reminder', `Completed reminder "${reminder?.title}"`);
  }

  // ---- Notifications --------------------------------------------------------------
  function markAllNotificationsRead() {
    notifications.setItems((prev) => prev.map((n) => (n.userId === currentUser?.id ? { ...n, read: true } : n)));
  }

  // ---- Admin ------------------------------------------------------------------------
  function setUserStatus(userId, status) {
    const user = users.items.find((u) => u.id === userId);
    users.update(userId, { status });
    logActivity('admin', `${status === 'suspended' ? 'Suspended' : 'Re-activated'} user ${user.name}`);
  }

  function updateSettings(changes) {
    setSettings((prev) => ({ ...prev, ...changes }));
  }

  /** Restores the original sample data (keeps display settings and the session). */
  function resetDemoData() {
    clearAppData(['settings', 'session']);
    seedCache = createSeedData();
    const fresh = seedCache;
    users.setItems(fresh.users);
    vehicles.setItems(fresh.vehicles);
    services.setItems(fresh.services);
    expenses.setItems(fresh.expenses);
    reminders.setItems(fresh.reminders);
    providers.setItems(fresh.providers);
    notifications.setItems(fresh.notifications);
    setActivity(fresh.activity);
    setChat([]);
  }

  const value = {
    // raw collections (the admin panel uses all of them)
    users: users.items,
    vehicles: vehicles.items,
    services: services.items,
    expenses: expenses.items,
    reminders: reminders.items,
    providers: providers.items,
    activity,
    // logged-in user and their own data
    currentUser,
    isAdmin: currentUser?.role === 'admin',
    mine,
    // actions
    login,
    signup,
    logout,
    updateProfile,
    changePassword,
    toggleFavouriteProvider,
    addVehicle,
    updateVehicle,
    deleteVehicle,
    restoreVehicle,
    addService,
    updateService,
    deleteService,
    restoreService,
    addExpense,
    updateExpense,
    deleteExpense,
    restoreExpense: (expense) => expenses.restore([expense]),
    addReminder,
    updateReminder: (id, changes) => {
      reminders.update(id, changes);
      logActivity('reminder', `Updated reminder "${changes.title}"`);
    },
    deleteReminder: (id) => {
      const reminder = reminders.items.find((r) => r.id === id);
      reminders.remove(id);
      logActivity('reminder', `Deleted reminder "${reminder.title}"`);
      return reminder;
    },
    restoreReminder: (reminder) => reminders.restore([reminder]),
    setReminderCompleted,
    addProvider: (data) => {
      const provider = providers.add({ ...data, reviews: 0 });
      logActivity('admin', `Added service provider ${data.name}`);
      return provider;
    },
    updateProvider: (id, data) => {
      providers.update(id, data);
      logActivity('admin', `Updated service provider ${data.name}`);
    },
    deleteProvider: (id) => {
      const provider = providers.items.find((p) => p.id === id);
      providers.remove(id);
      logActivity('admin', `Deleted service provider ${provider.name}`);
      return provider;
    },
    restoreProvider: (provider) => providers.restore([provider]),
    notify,
    markAllNotificationsRead,
    setUserStatus,
    logActivity,
    chat,
    setChat,
    settings,
    updateSettings,
    resetDemoData,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  const context = useContext(AppContext);
  if (!context) throw new Error('useApp must be used inside <AppProvider>');
  return context;
}
