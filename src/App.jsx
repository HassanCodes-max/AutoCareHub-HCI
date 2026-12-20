// Routes of the application and simple role-based route guards.
// Roles are simulated in the browser — a real system would check them on a server.

import { Link, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { ShieldAlert } from 'lucide-react';
import { useApp } from './context/AppContext';
import AppLayout from './components/AppLayout';
import { EmptyState } from './components/UI';
import LandingPage from './pages/LandingPage';
import Login from './pages/Login';
import Signup from './pages/Signup';
import Dashboard from './pages/Dashboard';
import Vehicles from './pages/Vehicles';
import VehicleDetails from './pages/VehicleDetails';
import Services from './pages/Services';
import Expenses from './pages/Expenses';
import Reminders from './pages/Reminders';
import Providers from './pages/Providers';
import AIAssistant from './pages/AIAssistant';
import Profile from './pages/Profile';
import Settings from './pages/Settings';
import Help from './pages/Help';
import AdminDashboard from './pages/AdminDashboard';
import DesignProcess from './pages/DesignProcess';
import NotFound from './pages/NotFound';

/** Only logged-in users may see the application pages. */
function RequireAuth({ children }) {
  const { currentUser } = useApp();
  const location = useLocation();
  if (!currentUser) return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  return children;
}

/** Login/signup pages are skipped when someone is already logged in. */
function GuestOnly({ children }) {
  const { currentUser, isAdmin } = useApp();
  if (currentUser) return <Navigate to={isAdmin ? '/admin' : '/dashboard'} replace />;
  return children;
}

/** Vehicle-owner pages: an administrator is sent to the admin dashboard instead. */
function UserOnly({ children }) {
  const { isAdmin } = useApp();
  return isAdmin ? <Navigate to="/admin" replace /> : children;
}

/** Admin controls are never shown to ordinary users — they see a clear message. */
function AdminOnly({ children }) {
  const { isAdmin } = useApp();
  if (isAdmin) return children;
  return (
    <EmptyState
      icon={ShieldAlert}
      title="Administrator access only"
      message="Your account does not have permission to view the admin panel. Log in with an administrator account to continue."
      action={<Link className="btn btn-primary" to="/dashboard">Back to dashboard</Link>}
    />
  );
}

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<LandingPage />} />
      <Route path="/login" element={<GuestOnly><Login /></GuestOnly>} />
      <Route path="/signup" element={<GuestOnly><Signup /></GuestOnly>} />
      <Route path="/design" element={<DesignProcess />} />

      <Route element={<RequireAuth><AppLayout /></RequireAuth>}>
        <Route path="/dashboard" element={<UserOnly><Dashboard /></UserOnly>} />
        <Route path="/vehicles" element={<UserOnly><Vehicles /></UserOnly>} />
        <Route path="/vehicles/:id" element={<UserOnly><VehicleDetails /></UserOnly>} />
        <Route path="/services" element={<UserOnly><Services /></UserOnly>} />
        <Route path="/expenses" element={<UserOnly><Expenses /></UserOnly>} />
        <Route path="/reminders" element={<UserOnly><Reminders /></UserOnly>} />
        <Route path="/providers" element={<UserOnly><Providers /></UserOnly>} />
        <Route path="/assistant" element={<UserOnly><AIAssistant /></UserOnly>} />
        <Route path="/profile" element={<Profile />} />
        <Route path="/settings" element={<Settings />} />
        <Route path="/help" element={<Help />} />
        <Route path="/admin" element={<AdminOnly><AdminDashboard /></AdminOnly>} />
      </Route>

      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}
