import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Accessibility, Bell, CalendarClock, Info, Keyboard, LogOut, Mail, Moon, RotateCcw, Settings as SettingsIcon,
  Type, User, Volume2, Wrench, Zap,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { useToast } from '../components/Toast';
import { ConfirmDialog } from '../components/Modal';
import { PageHeader, Switch, DemoNote } from '../components/UI';
import { isSpeechSupported, speak } from '../utils/speech';

const TEXT_SIZES = [
  { value: 'normal', label: 'Default', sample: '100%' },
  { value: 'large', label: 'Large', sample: '112%' },
  { value: 'xlarge', label: 'Extra large', sample: '125%' },
];

export default function Settings() {
  const { settings, updateSettings, currentUser, logout, resetDemoData } = useApp();
  const toast = useToast();
  const [confirmReset, setConfirmReset] = useState(false);
  const [confirmLogout, setConfirmLogout] = useState(false);

  // Every change is saved immediately and confirmed with a short message.
  function change(key, value, message) {
    updateSettings({ [key]: value });
    toast.info(message);
  }

  function handleVoice(on) {
    updateSettings({ voice: on });
    if (on) {
      if (isSpeechSupported()) speak('Voice assistance is on. Notifications and assistant replies will be read aloud.');
      toast.info(isSpeechSupported() ? 'Voice assistance turned on.' : 'Voice assistance turned on, but this browser does not support speech.');
    } else {
      toast.info('Voice assistance turned off.');
    }
  }

  return (
    <>
      <PageHeader title="Settings" icon={SettingsIcon} description="Adjust the display, notifications and accessibility options. Changes are saved automatically." />

      <div className="settings-grid">
        <section className="card" aria-labelledby="appearance-title">
          <h2 id="appearance-title" className="card-title">Appearance</h2>
          <Switch
            id="set-dark"
            icon={Moon}
            label="Dark mode"
            description="Uses a dark background that can reduce glare at night."
            checked={settings.theme === 'dark'}
            onChange={(on) => change('theme', on ? 'dark' : 'light', `Dark mode turned ${on ? 'on' : 'off'}.`)}
          />
          <fieldset className="text-size">
            <legend className="switch-label"><Type size={20} aria-hidden="true" /> Text size</legend>
            <p className="switch-description">Make all text and controls larger for easier reading.</p>
            <div className="segmented">
              {TEXT_SIZES.map((size) => (
                <label key={size.value} className={`segment${settings.textSize === size.value ? ' segment-active' : ''}`}>
                  <input
                    type="radio"
                    name="textSize"
                    value={size.value}
                    checked={settings.textSize === size.value}
                    onChange={() => change('textSize', size.value, `Text size set to ${size.label.toLowerCase()}.`)}
                  />
                  {size.label} <span className="small muted">({size.sample})</span>
                </label>
              ))}
            </div>
          </fieldset>
          <Switch
            id="set-motion"
            icon={Zap}
            label="Reduce motion"
            description="Turns off animations and smooth scrolling."
            checked={settings.reduceMotion}
            onChange={(on) => change('reduceMotion', on, `Reduce motion turned ${on ? 'on' : 'off'}.`)}
          />
        </section>

        <section className="card" aria-labelledby="notify-title">
          <h2 id="notify-title" className="card-title">Notifications</h2>
          <Switch
            id="set-rem"
            icon={CalendarClock}
            label="Maintenance reminder alerts"
            description="Show overdue and due-soon reminders in the notification bell."
            checked={settings.notifyReminders}
            onChange={(on) => change('notifyReminders', on, `Reminder alerts turned ${on ? 'on' : 'off'}.`)}
          />
          <Switch
            id="set-upd"
            icon={Wrench}
            label="Service & record updates"
            description="Notify me when service records are added."
            checked={settings.notifyUpdates}
            onChange={(on) => change('notifyUpdates', on, `Service updates turned ${on ? 'on' : 'off'}.`)}
          />
          <Switch
            id="set-mail"
            icon={Mail}
            label="Weekly email summary (demo)"
            description="Simulated preference only — this prototype cannot send emails."
            checked={settings.notifyEmail}
            onChange={(on) => change('notifyEmail', on, `Email summary preference saved (demo — no emails are sent).`)}
          />
        </section>

        <section className="card" aria-labelledby="a11y-title">
          <h2 id="a11y-title" className="card-title">Accessibility &amp; assistance</h2>
          <Switch
            id="set-voice"
            icon={Volume2}
            label="Voice assistance (demonstration)"
            description="Reads notifications and assistant replies aloud using your browser’s built-in speech."
            checked={settings.voice}
            onChange={handleVoice}
          />
          {settings.voice && (
            <button type="button" className="btn btn-secondary btn-sm" onClick={() => speak('This is a test of AutoCare Hub voice assistance.')}>
              <Volume2 size={16} aria-hidden="true" /> Test voice
            </button>
          )}
          {!isSpeechSupported() && <DemoNote>Your browser does not support speech synthesis.</DemoNote>}
          <Switch
            id="set-keys"
            icon={Keyboard}
            label="Keyboard shortcuts"
            description="Single-key shortcuts such as D for Dashboard. Turn off if you use speech input."
            checked={settings.shortcuts}
            onChange={(on) => change('shortcuts', on, `Keyboard shortcuts turned ${on ? 'on' : 'off'}.`)}
          />
          <Link to="/help" className="text-link">View all keyboard shortcuts</Link>
        </section>

        <section className="card" aria-labelledby="a11y-info-title">
          <h2 id="a11y-info-title" className="card-title"><Accessibility size={20} aria-hidden="true" /> Accessibility features</h2>
          <ul className="check-list">
            <li>Text colours meet at least 4.5:1 contrast in light and dark mode.</li>
            <li>Every page can be used with the keyboard; focus is always clearly outlined.</li>
            <li>Buttons and links are at least 44 × 44 pixels for easy tapping.</li>
            <li>All form fields have visible labels and clear error messages.</li>
            <li>Status is never shown by colour alone — text labels are always included.</li>
            <li>A “Skip to main content” link appears when you press Tab.</li>
          </ul>
        </section>

        <section className="card" aria-labelledby="account-title">
          <h2 id="account-title" className="card-title"><User size={20} aria-hidden="true" /> Account</h2>
          <dl className="spec-list">
            <div><dt>Signed in as</dt><dd>{currentUser.email}</dd></div>
            <div><dt>Role</dt><dd>{currentUser.role === 'admin' ? 'Administrator' : 'Vehicle owner'}</dd></div>
          </dl>
          <div className="form-actions form-actions-start">
            <Link to="/profile" className="btn btn-secondary">Edit profile &amp; password</Link>
            <button type="button" className="btn btn-secondary" onClick={() => setConfirmLogout(true)}>
              <LogOut size={18} aria-hidden="true" /> Log out
            </button>
          </div>
          <div className="danger-zone">
            <h3 className="sub-title"><Info size={18} aria-hidden="true" /> Demo data</h3>
            <p className="small muted">Restore all sample vehicles, records and accounts to their original state. Display settings are kept.</p>
            <button type="button" className="btn btn-ghost-danger" onClick={() => setConfirmReset(true)}>
              <RotateCcw size={18} aria-hidden="true" /> Reset demo data
            </button>
          </div>
        </section>
      </div>

      <ConfirmDialog
        open={confirmReset}
        title="Reset all demo data?"
        message="Every vehicle, record, reminder and account change made in this browser will be replaced with the original sample data. This cannot be undone."
        confirmLabel="Reset data"
        onConfirm={() => {
          resetDemoData();
          setConfirmReset(false);
          toast.success('Demo data has been reset.');
        }}
        onCancel={() => setConfirmReset(false)}
      />
      <ConfirmDialog
        open={confirmLogout}
        title="Log out of AutoCare Hub?"
        message="You will need to log in again to access your vehicles."
        confirmLabel="Log out"
        tone="primary"
        onConfirm={() => {
          setConfirmLogout(false);
          logout();
          toast.info('You have been logged out.');
        }}
        onCancel={() => setConfirmLogout(false)}
      />
    </>
  );
}
