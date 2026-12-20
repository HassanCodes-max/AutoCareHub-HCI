import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Info, LogIn, Mail } from 'lucide-react';
import AuthLayout from '../components/AuthLayout';
import FormField, { CheckboxField, FormAlert, PasswordField } from '../components/FormInput';
import Modal from '../components/Modal';
import { useApp } from '../context/AppContext';
import { useToast } from '../components/Toast';
import { useForm } from '../hooks/useForm';
import { isEmail, validateLogin } from '../utils/validation';
import { DEMO_ACCOUNTS } from '../data/mockData';

export default function Login() {
  const { login } = useApp();
  const toast = useToast();
  const navigate = useNavigate();
  const location = useLocation();
  const form = useForm({ email: '', password: '', remember: true }, validateLogin, 'login');
  const [authError, setAuthError] = useState('');
  const [loading, setLoading] = useState(false);
  const [forgotOpen, setForgotOpen] = useState(false);

  const onSubmit = form.handleSubmit((values) => {
    setAuthError('');
    setLoading(true);
    // A short delay simulates contacting a server, so the loading state is visible.
    setTimeout(() => {
      const result = login(values.email, values.password, values.remember);
      setLoading(false);
      if (!result.ok) {
        setAuthError(result.error);
        return;
      }
      toast.success(`Welcome back, ${result.user.name.split(' ')[0]}! You are now logged in.`);
      const fallback = result.user.role === 'admin' ? '/admin' : '/dashboard';
      navigate(result.user.role === 'admin' ? '/admin' : location.state?.from || fallback, { replace: true });
    }, 600);
  });

  function fillDemo(type) {
    form.setValues({ ...form.values, ...DEMO_ACCOUNTS[type] });
    setAuthError('');
  }

  return (
    <AuthLayout title="Log in to AutoCare Hub" subtitle="Welcome back! Enter your details to continue.">
      <form onSubmit={onSubmit} noValidate className="form">
        <FormAlert message={form.formAlert} />
        {authError && (
          <div className="alert alert-danger" role="alert">
            <span>{authError}</span>
          </div>
        )}
        <FormField label="Email address" type="email" autoComplete="email" required placeholder="name@example.com" {...form.field('email')} />
        <PasswordField label="Password" required {...form.field('password')} />

        <div className="form-row-between">
          <CheckboxField
            id="login-remember"
            name="remember"
            checked={form.values.remember}
            onChange={form.handleChange}
            label="Remember me on this device"
          />
          <button type="button" className="link-btn" onClick={() => setForgotOpen(true)}>Forgot password?</button>
        </div>

        <button type="submit" className="btn btn-primary btn-block btn-lg" disabled={loading} aria-busy={loading}>
          {loading ? <span className="spinner" aria-hidden="true" /> : <LogIn size={18} aria-hidden="true" />}
          {loading ? 'Logging in…' : 'Log in'}
        </button>
      </form>

      <p className="auth-switch">
        New to AutoCare Hub? <Link to="/signup">Create an account</Link>
      </p>

      <section className="demo-box" aria-labelledby="demo-title">
        <h2 id="demo-title"><Info size={16} aria-hidden="true" /> Demo accounts (prototype)</h2>
        <p className="small">Fill in a demo account with one click, then press Log in.</p>
        <div className="demo-actions">
          <button type="button" className="btn btn-secondary btn-sm" onClick={() => fillDemo('user')}>
            Use vehicle owner account
          </button>
          <button type="button" className="btn btn-secondary btn-sm" onClick={() => fillDemo('admin')}>
            Use administrator account
          </button>
        </div>
        <p className="small muted">
          Owner: {DEMO_ACCOUNTS.user.email} / {DEMO_ACCOUNTS.user.password}<br />
          Admin: {DEMO_ACCOUNTS.admin.email} / {DEMO_ACCOUNTS.admin.password}
        </p>
      </section>

      <ForgotPasswordDialog open={forgotOpen} onClose={() => setForgotOpen(false)} initialEmail={form.values.email} />
    </AuthLayout>
  );
}

/** Simulated password reset — clearly states that no email is actually sent. */
function ForgotPasswordDialog({ open, onClose, initialEmail }) {
  const [email, setEmail] = useState(initialEmail);
  const [error, setError] = useState('');
  const [sent, setSent] = useState(false);

  // Pre-fill with whatever the user already typed on the login form.
  useEffect(() => {
    if (open) setEmail(initialEmail);
  }, [open, initialEmail]);

  function close() {
    setSent(false);
    setError('');
    onClose();
  }

  function submit(event) {
    event.preventDefault();
    if (!isEmail(email)) {
      setError('Enter a valid email address, for example name@example.com.');
      return;
    }
    setSent(true);
  }

  return (
    <Modal open={open} title="Reset your password" onClose={close} size="sm">
      {sent ? (
        <div className="stack">
          <div className="alert alert-success" role="status">
            <Mail size={18} aria-hidden="true" />
            <span>If an account exists for {email}, a reset link would be sent to it.</span>
          </div>
          <p className="demo-note">Demonstration only: this prototype has no email server, so no message is actually sent.</p>
          <button type="button" className="btn btn-primary" onClick={close}>Back to login</button>
        </div>
      ) : (
        <form onSubmit={submit} noValidate className="form">
          <p className="muted">Enter the email you registered with and we will send you a reset link.</p>
          <FormField
            id="forgot-email"
            name="email"
            label="Email address"
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            error={error}
          />
          <div className="form-actions">
            <button type="button" className="btn btn-secondary" onClick={close}>Cancel</button>
            <button type="submit" className="btn btn-primary">Send reset link</button>
          </div>
        </form>
      )}
    </Modal>
  );
}
