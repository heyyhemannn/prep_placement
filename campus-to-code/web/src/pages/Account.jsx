import Link from '@/components/Link';
import { useState } from 'react';
import { motion } from 'framer-motion';
import Icon from '@/components/Icon';
import { Scene } from '@/components/Illustrations';

import { useProgress } from '@/lib/store';
import { useTheme } from '@/lib/theme';
import { profileOf, goalOptions } from '@/lib/coach';

const friendly = (e) => {
  const m = String(e?.message || e);
  if (/invalid login/i.test(m)) return 'Email or password is incorrect.';
  if (/already registered/i.test(m)) return 'An account with this email exists. Sign in instead.';
  if (/not confirmed/i.test(m)) return 'Confirm your email first: open the link we sent you, then sign in.';
  if (/password should be/i.test(m)) return 'Use at least 8 characters for the password.';
  if (/rate limit|too many/i.test(m)) return 'Too many attempts. Wait a minute and try again.';
  if (/fetch|network/i.test(m)) return 'No connection. Check your internet and try again.';
  return m;
};

export default function Account() {
  const { state, ready, cloud, account } = useProgress();
  const { theme, toggle } = useTheme();
  const [mode, setMode] = useState('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [note, setNote] = useState(null);
  const [busy, setBusy] = useState(false);
  const profile = ready ? profileOf(state) : null;

  async function submit(e) {
    e.preventDefault();
    setBusy(true); setNote(null);
    try {
      if (mode === 'reset') { await account.resetPassword(email); setNote({ ok: true, text: 'Check your email for a reset link.' }); }
      else if (mode === 'register') { const live = await account.signUp(email, password); setNote({ ok: true, text: live ? 'Account created. Your progress is syncing.' : 'Account created. Open the confirmation link we emailed you, then sign in here.' }); if (!live) setMode('login'); }
      else await account.signIn(email, password);
      setPassword('');
    } catch (err) { setNote({ ok: false, text: friendly(err) }); }
    finally { setBusy(false); }
  }
  async function newPassword(e) {
    e.preventDefault(); setBusy(true);
    try { await account.setPassword(password); setPassword(''); } catch (err) { setNote({ ok: false, text: friendly(err) }); } finally { setBusy(false); }
  }

  return (
    <div className="page">
      <div className="auth">
        <motion.section className="card" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} style={{ display: 'grid', gap: 16 }}>

          <div style={{ display: 'grid', placeItems: 'center' }}><Scene name="devices" size={230} /></div>
          <h1 style={{ fontSize: '1.7rem' }}>{cloud.signedIn ? 'Account' : mode === 'register' ? 'Create account' : mode === 'reset' ? 'Reset password' : 'Sign in'}</h1>

          {cloud.signedIn && <p className={'notice' + (cloud.status.startsWith('Synced') ? ' ok' : cloud.status === 'Sync paused' ? ' error' : '')} role="status"><b>{cloud.status}</b>{cloud.email ? ' · ' + cloud.email : ''}</p>}
          {!cloud.signedIn && cloud.status === 'Sync paused' && <p className="notice error" role="status">{cloud.message}</p>}

          {cloud.signedIn && cloud.recovery && (
            <form onSubmit={newPassword} style={{ display: 'grid', gap: 12 }}>
              <label className="field">New password<input type="password" required minLength={8} value={password} onChange={(e) => setPassword(e.target.value)} autoComplete="new-password" /></label>
              <button className="btn primary" disabled={busy}>Save new password</button>
            </form>
          )}
          {cloud.signedIn ? (
            <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
              <button type="button" className="btn" onClick={() => account.syncNow()}><Icon name="refresh" size={18} />Sync now</button>
              <button type="button" className="btn ghost" onClick={() => account.signOut()}>Sign out of this device</button>
            </div>
          ) : (
            <>
              {mode !== 'reset' && (
                <div className="auth-tabs" role="tablist" aria-label="Account">
                  {[['login', 'Sign in'], ['register', 'Create account']].map(([k, label]) => (
                    <button key={k} type="button" role="tab" aria-selected={mode === k} className="auth-tab" onClick={() => { setMode(k); setNote(null); }}>
                      {mode === k && <motion.span layoutId="auth-bg" className="tab-bg" />}{label}
                    </button>
                  ))}
                </div>
              )}
              <form onSubmit={submit} style={{ display: 'grid', gap: 12 }}>
                <label className="field">Email<input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" inputMode="email" /></label>
                {mode !== 'reset' && <label className="field">Password<input type="password" required minLength={mode === 'register' ? 8 : 1} value={password} onChange={(e) => setPassword(e.target.value)} autoComplete={mode === 'register' ? 'new-password' : 'current-password'} /></label>}
                {note && <p className={'notice ' + (note.ok ? 'ok' : 'error')} role="alert">{note.text}</p>}
                <button className="btn primary big" disabled={busy}>{busy ? 'Please wait…' : mode === 'register' ? 'Create account' : mode === 'reset' ? 'Send reset link' : 'Sign in'}</button>
                <button type="button" className="btn ghost small" onClick={() => { setMode(mode === 'reset' ? 'login' : 'reset'); setNote(null); }}>{mode === 'reset' ? 'Back to sign in' : 'Forgot password?'}</button>
              </form>

            </>
          )}
        </motion.section>

        <section className="card" style={{ display: 'grid', gap: 12 }}>
          <div className="row"><h2 style={{ fontSize: '1.2rem' }}>Your plan</h2><Link href="/welcome" className="btn small">Edit</Link></div>
          {profile ? (
            <div className="list">
              <div className="item"><Icon name="user" />{profile.name || 'No name set'}</div>
              <div className="item"><Icon name="briefcase" />{profile.role}</div>
              <div className="item"><Icon name="target" />{goalOptions.find((g) => g.minutes === profile.goal)?.label || 'Custom'} · {profile.goal} min a day</div>
              <div className="item"><Icon name="clock" />Reminder at {profile.remind} IST · {profile.notify ? 'notifications on' : 'in-app only'}</div>
            </div>
          ) : <p className="muted">Not personalised yet. Set your name, role, goal and reminders.</p>}
        </section>

        <section className="card row">
          <span><b>Appearance</b><br /><span className="muted">{theme === 'dark' ? 'Dark' : 'Light'} theme on this device</span></span>
          <button type="button" className="btn" onClick={toggle}><Icon name={theme === 'dark' ? 'sun' : 'moon'} size={18} />Switch to {theme === 'dark' ? 'light' : 'dark'}</button>
        </section>
      </div>
    </div>
  );
}
