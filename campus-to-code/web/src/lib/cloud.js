// Account and realtime sync for the React edition.
// It stores progress in the same study_progress row and the same field/id entry format as the
// classic edition, so a phone, laptop and tablet stay in step whichever edition each one uses.
import { createClient } from '@supabase/supabase-js';
import { capture, combine, applyEntries } from './shared';

export const PROJECT_URL = 'https://prnnjiqnqpldiexhrjti.supabase.co';
// Publishable keys are designed to be public; row-level security limits each account to its own row.
export const PUBLISHABLE_KEY = 'sb_publishable_fW5ieSVnZSEwauazubvAGg_AVCbrHlf';
const SYNC_KEY = 'campus-sync-v1';

let client;
export function cloudClient() {
  client ??= createClient(PROJECT_URL, PUBLISHABLE_KEY, {
    auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true, flowType: 'pkce', storageKey: 'campus-auth-' + new URL(PROJECT_URL).hostname },
  });
  return client;
}

const time = () => new Date().toLocaleTimeString('en-IN', { timeZone: 'Asia/Kolkata', hour: 'numeric', minute: '2-digit' });

/**
 * state: the mutable progress object. persist(): write it to this device. repaint(): re-render.
 * report(cloud): {status, message, email, signedIn, recovery}.
 */
export function createSync(state, persist, repaint, report) {
  const supabase = cloudClient();
  let metadata;
  try { metadata = JSON.parse(localStorage.getItem(SYNC_KEY)) || {}; } catch { metadata = {}; }
  if (state.focus && !Object.keys(state.focusSessions || {}).length) state.focusSessions = { legacy: state.focus };
  if (state.log?.length && !Object.keys(state.mistakes || {}).length) state.mistakes = { legacy: state.log };
  let entries = capture(state, metadata.entries || {}, metadata.entries ? Date.now() : 0);
  let owner = null, email = '', active = false, pending = false, retry, debounce, channel, version = 0, recovery = false;
  const cloud = { status: 'Device only', message: 'Progress is saved on this device. Sign in to use it on every device.', email: '', signedIn: false, recovery: false };
  const emit = (patch) => { Object.assign(cloud, patch); report({ ...cloud }); };
  const remember = () => { metadata.entries = entries; try { localStorage.setItem(SYNC_KEY, JSON.stringify(metadata)); } catch { emit({ message: 'This device is out of storage. Keep this tab open until it syncs.' }); } };

  function changed() {
    const next = capture(state, entries, Date.now());
    if (!Object.keys(next).some((key) => next[key] !== entries[key])) return;
    entries = next;
    version++;
    remember();
    if (owner) emit({ status: 'Sync pending' });
    clearTimeout(debounce);
    debounce = setTimeout(sync, 550);
  }

  async function sync() {
    if (!owner) return;
    if (active) { pending = true; return; }
    clearTimeout(retry);
    active = true;
    const uid = owner;
    try {
      for (let attempt = 0; attempt < 5; attempt++) {
        const { data, error } = await supabase.from('study_progress').select('entries,revision').eq('user_id', uid).maybeSingle();
        if (error) throw error;
        if (owner !== uid) return;
        const remote = data?.entries || {};
        const merged = combine(entries, remote);
        const before = version;
        if (!data || Object.keys(merged).some((k) => JSON.stringify(remote[k]) !== JSON.stringify(merged[k]))) {
          const table = supabase.from('study_progress');
          // The revision check stops two devices from overwriting each other's write.
          const write = data
            ? table.update({ entries: merged, revision: data.revision + 1 }).eq('user_id', uid).eq('revision', data.revision)
            : table.insert({ user_id: uid, entries: merged });
          const result = await write.select('revision');
          if (result.error?.code === '23505') continue;
          if (result.error) throw result.error;
          if (!result.data.length || version !== before) continue;
        }
        if (owner !== uid) return;
        const different = Object.keys(merged).some((k) => merged[k] !== entries[k]);
        entries = merged;
        remember();
        if (different) { applyEntries(state, entries); persist(); repaint(); }
        emit({ status: 'Synced · ' + time() + ' IST', message: 'Signed in as ' + email + '. Changes appear on your other devices within seconds.' });
        return;
      }
      throw Error('busy');
    } catch (error) {
      emit({ status: 'Sync paused', message: error?.code === 'PGRST205' ? 'The study_progress table is missing. Run supabase.sql in the Supabase SQL editor.' : 'Could not reach the sync service. Retrying in 30 seconds; your progress is safe on this device.' });
      retry = setTimeout(sync, 30000);
    } finally {
      active = false;
      if (pending) { pending = false; setTimeout(sync, 100); }
    }
  }

  function signedOut() {
    owner = null; email = '';
    if (channel) { supabase.removeChannel(channel); channel = null; }
    emit({ status: 'Device only', email: '', signedIn: false, message: 'Progress is saved on this device. Sign in to use it on every device.' });
  }

  supabase.auth.onAuthStateChange((event, session) => {
    if (event === 'PASSWORD_RECOVERY') { recovery = true; emit({ recovery: true, message: 'Choose a new password for your account.' }); }
    if (!session) { signedOut(); return; }
    const id = session.user.id;
    if (id === owner) return;
    const account = PROJECT_URL + '/' + id;
    if (metadata.account && metadata.account !== account) {
      emit({ message: 'This device already holds another account’s progress. Use a separate browser profile for a second account so the two stay apart.' });
      setTimeout(() => supabase.auth.signOut({ scope: 'local' }), 0);
      return;
    }
    metadata.account = account;
    remember();
    owner = id;
    email = session.user.email || '';
    emit({ status: 'Sync pending', email, signedIn: true, recovery, message: 'Signed in as ' + email + ' · syncing…' });
    setTimeout(() => {
      if (owner !== id) return;
      channel = supabase.channel('study-' + id)
        .on('postgres_changes', { event: '*', schema: 'public', table: 'study_progress', filter: 'user_id=eq.' + id }, () => sync())
        .subscribe((status) => { if (status === 'SUBSCRIBED') sync(); });
      sync();
    }, 0);
  });

  const wake = () => { if (!document.hidden) sync(); };
  window.addEventListener('online', sync);
  window.addEventListener('focus', sync);
  // Phones and tablets often resume from the background without a focus event.
  document.addEventListener('visibilitychange', wake);
  const poll = setInterval(() => { if (!document.hidden) sync(); }, 60000);

  return {
    changed,
    async signIn(mail, password) {
      const { error } = await supabase.auth.signInWithPassword({ email: mail.trim(), password });
      if (error) throw error;
    },
    async signUp(mail, password) {
      const { data, error } = await supabase.auth.signUp({ email: mail.trim(), password, options: { emailRedirectTo: location.origin + location.pathname } });
      if (error) throw error;
      return Boolean(data.session);
    },
    async resetPassword(mail) {
      const { error } = await supabase.auth.resetPasswordForEmail(mail.trim(), { redirectTo: location.origin + location.pathname });
      if (error) throw error;
    },
    async setPassword(password) {
      const { error } = await supabase.auth.updateUser({ password });
      if (error) throw error;
      recovery = false;
      emit({ recovery: false, message: 'Password updated. You are signed in as ' + email + '.' });
    },
    async signOut() {
      owner = null;
      await supabase.removeAllChannels();
      await supabase.auth.signOut({ scope: 'local' });
      signedOut();
    },
    syncNow: sync,
    stop() {
      clearInterval(poll); clearTimeout(retry); clearTimeout(debounce);
      window.removeEventListener('online', sync); window.removeEventListener('focus', sync);
      document.removeEventListener('visibilitychange', wake);
    },
  };
}
