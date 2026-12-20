import { useState } from 'react';
import { KeyRound, Save, Upload, User, X } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { useToast } from '../components/Toast';
import FormField, { FormAlert, PasswordField } from '../components/FormInput';
import { Avatar, Badge, PageHeader } from '../components/UI';
import { useForm } from '../hooks/useForm';
import { passwordRules, validatePasswordChange, validateProfile } from '../utils/validation';
import { formatDate } from '../utils/format';

export default function Profile() {
  const { currentUser, updateProfile, changePassword, mine, isAdmin } = useApp();
  const toast = useToast();
  const profile = useForm({ name: currentUser.name, phone: currentUser.phone || '', city: currentUser.city || '' }, validateProfile, 'profile');
  const password = useForm({ currentPassword: '', newPassword: '', confirmPassword: '' }, validatePasswordChange, 'pw');
  const [passwordError, setPasswordError] = useState('');
  const [photoError, setPhotoError] = useState('');

  const isDirty =
    profile.values.name !== currentUser.name ||
    profile.values.phone !== (currentUser.phone || '') ||
    profile.values.city !== (currentUser.city || '');

  const saveProfile = profile.handleSubmit((values) => {
    updateProfile({ name: values.name.trim(), phone: values.phone.trim(), city: values.city.trim() });
    toast.success('Profile changes saved successfully.');
  });

  const savePassword = password.handleSubmit((values) => {
    const result = changePassword(values.currentPassword, values.newPassword);
    if (!result.ok) {
      setPasswordError(result.error);
      document.getElementById('pw-currentPassword')?.focus();
      return;
    }
    setPasswordError('');
    password.reset();
    toast.success('Password changed. Use your new password next time you log in.');
  });

  function handlePhoto(event) {
    const file = event.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/') || file.size > 200 * 1024) {
      setPhotoError('Please choose an image file smaller than 200 KB.');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      updateProfile({ avatar: reader.result });
      setPhotoError('');
      toast.success('Profile photo updated.');
    };
    reader.readAsDataURL(file);
  }

  return (
    <>
      <PageHeader title="My profile" icon={User} description="Manage your personal information and password." />

      <div className="profile-layout">
        <section className="card profile-summary" aria-label="Account summary">
          <Avatar user={currentUser} size={96} />
          <h2 className="profile-name">{currentUser.name}</h2>
          <p className="muted">{currentUser.email}</p>
          <Badge tone={isAdmin ? 'info' : 'neutral'}>{isAdmin ? 'Administrator' : 'Vehicle owner'}</Badge>
          <dl className="spec-list spec-list-center">
            <div><dt>Member since</dt><dd>{formatDate(currentUser.joined)}</dd></div>
            {!isAdmin && <div><dt>Vehicles</dt><dd>{mine.vehicles.length}</dd></div>}
          </dl>
          <div className="stack-sm">
            <label className="btn btn-secondary btn-sm file-label">
              <Upload size={16} aria-hidden="true" /> {currentUser.avatar ? 'Change photo' : 'Upload photo'}
              <input type="file" accept="image/*" className="sr-only" onChange={handlePhoto} />
            </label>
            {currentUser.avatar && (
              <button type="button" className="btn btn-ghost btn-sm" onClick={() => { updateProfile({ avatar: '' }); toast.info('Profile photo removed.'); }}>
                <X size={16} aria-hidden="true" /> Remove photo
              </button>
            )}
            {photoError && <p className="field-error" role="alert">{photoError}</p>}
          </div>
        </section>

        <div className="stack">
          <section className="card" aria-labelledby="pi-title">
            <h2 id="pi-title" className="card-title">Personal information</h2>
            <form onSubmit={saveProfile} noValidate className="form">
              <FormAlert message={profile.formAlert} />
              <div className="form-grid">
                <FormField label="Full name" required autoComplete="name" {...profile.field('name')} />
                <div className="field">
                  <label htmlFor="profile-email" className="field-label">Email address</label>
                  <p id="profile-email-hint" className="field-hint">Your login email cannot be changed in this prototype.</p>
                  <input id="profile-email" className="input" value={currentUser.email} readOnly aria-describedby="profile-email-hint" />
                </div>
                <FormField label="Phone number" type="tel" autoComplete="tel" placeholder="+92 300 1234567" {...profile.field('phone')} />
                <FormField label="City" autoComplete="address-level2" placeholder="e.g. Islamabad" {...profile.field('city')} />
              </div>
              <div className="form-actions form-actions-start">
                <button type="submit" className="btn btn-primary" disabled={!isDirty}>
                  <Save size={18} aria-hidden="true" /> Save changes
                </button>
                {isDirty && (
                  <button type="button" className="btn btn-secondary" onClick={() => profile.reset({ name: currentUser.name, phone: currentUser.phone || '', city: currentUser.city || '' })}>
                    Discard changes
                  </button>
                )}
                {!isDirty && <span className="small muted">No unsaved changes</span>}
              </div>
            </form>
          </section>

          <section className="card" aria-labelledby="pw-title">
            <h2 id="pw-title" className="card-title"><KeyRound size={20} aria-hidden="true" /> Change password</h2>
            <p className="demo-note">Demonstration: the password is stored only in this browser. Never reuse a real password here.</p>
            <form onSubmit={savePassword} noValidate className="form">
              <FormAlert message={password.formAlert} />
              {passwordError && <div className="alert alert-danger" role="alert">{passwordError}</div>}
              <div className="form-grid">
                <PasswordField label="Current password" required {...password.field('currentPassword')} />
                <div />
                <PasswordField
                  label="New password"
                  required
                  autoComplete="new-password"
                  hint={passwordRules('').map((r) => r.label).join(' · ')}
                  {...password.field('newPassword')}
                />
                <PasswordField label="Confirm new password" required autoComplete="new-password" {...password.field('confirmPassword')} />
              </div>
              <div className="form-actions form-actions-start">
                <button type="submit" className="btn btn-primary">Update password</button>
              </div>
            </form>
          </section>
        </div>
      </div>
    </>
  );
}
