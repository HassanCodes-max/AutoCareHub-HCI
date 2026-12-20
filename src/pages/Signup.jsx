import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Check, UserPlus, X } from 'lucide-react';
import AuthLayout from '../components/AuthLayout';
import FormField, { CheckboxField, FormAlert, PasswordField } from '../components/FormInput';
import Modal from '../components/Modal';
import { useApp } from '../context/AppContext';
import { useToast } from '../components/Toast';
import { useForm } from '../hooks/useForm';
import { passwordRules, passwordStrength, validateSignup } from '../utils/validation';

export default function Signup() {
  const { signup } = useApp();
  const toast = useToast();
  const navigate = useNavigate();
  const form = useForm({ name: '', email: '', password: '', confirmPassword: '', terms: false }, validateSignup, 'signup');
  const [serverError, setServerError] = useState('');
  const [loading, setLoading] = useState(false);
  const [termsOpen, setTermsOpen] = useState(false);

  const strength = passwordStrength(form.values.password);
  const rules = passwordRules(form.values.password);

  const onSubmit = form.handleSubmit((values) => {
    setServerError('');
    setLoading(true);
    setTimeout(() => {
      const result = signup(values);
      setLoading(false);
      if (!result.ok) {
        setServerError(result.error);
        document.getElementById('signup-email')?.focus();
        return;
      }
      toast.success('Account created successfully. Welcome to AutoCare Hub!');
      navigate('/dashboard', { replace: true });
    }, 600);
  });

  return (
    <AuthLayout title="Create your account" subtitle="It takes less than a minute. All fields are required.">
      <form onSubmit={onSubmit} noValidate className="form">
        <FormAlert message={form.formAlert} />
        {serverError && (
          <div className="alert alert-danger" role="alert">
            <span>{serverError} <Link to="/login">Go to login</Link></span>
          </div>
        )}
        <FormField label="Full name" autoComplete="name" required placeholder="e.g. Ayesha Khan" {...form.field('name')} />
        <FormField label="Email address" type="email" autoComplete="email" required placeholder="name@example.com" {...form.field('email')} />
        <PasswordField label="Password" required autoComplete="new-password" {...form.field('password')} />

        {/* Live password checklist: users see the rules before making a mistake (error prevention). */}
        <div className="password-help" aria-live="polite">
          {strength.label && (
            <div className="strength">
              <div className={`strength-bar strength-${strength.score}`}><span /><span /><span /></div>
              <span className="small">Strength: <strong>{strength.label}</strong></span>
            </div>
          )}
          <ul className="rule-list">
            {rules.map((rule) => (
              <li key={rule.label} className={rule.met ? 'rule-met' : ''}>
                {rule.met ? <Check size={16} aria-hidden="true" /> : <X size={16} aria-hidden="true" />}
                {rule.label}
                <span className="sr-only">{rule.met ? ' — done' : ' — not yet'}</span>
              </li>
            ))}
          </ul>
        </div>

        <PasswordField label="Confirm password" required autoComplete="new-password" {...form.field('confirmPassword')} />

        <CheckboxField
          id="signup-terms"
          name="terms"
          checked={form.values.terms}
          onChange={form.handleChange}
          error={form.visibleError('terms')}
          label="I agree to the terms of use and privacy notice"
        >
          <button type="button" className="link-btn small" onClick={() => setTermsOpen(true)}>Read terms</button>
        </CheckboxField>

        <button type="submit" className="btn btn-primary btn-block btn-lg" disabled={loading} aria-busy={loading}>
          {loading ? <span className="spinner" aria-hidden="true" /> : <UserPlus size={18} aria-hidden="true" />}
          {loading ? 'Creating account…' : 'Create account'}
        </button>
      </form>

      <p className="auth-switch">
        Already have an account? <Link to="/login">Log in</Link>
      </p>

      <Modal
        open={termsOpen}
        title="Terms of use (prototype)"
        onClose={() => setTermsOpen(false)}
        footer={<button type="button" className="btn btn-primary" onClick={() => setTermsOpen(false)}>Close</button>}
      >
        <div className="prose">
          <p>AutoCare Hub is a university prototype created for the HCI &amp; Computer Graphics course.</p>
          <ul>
            <li>Your data is stored only in this browser (LocalStorage) and is never sent to a server.</li>
            <li>Do not enter real passwords or sensitive personal information.</li>
            <li>The AI assistant gives general information only and does not replace a professional inspection.</li>
            <li>Service providers, ratings and sample records are fictional.</li>
          </ul>
        </div>
      </Modal>
    </AuthLayout>
  );
}
