import { useCallback, useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import Link from '@/components/Link';
import Icon from '@/components/Icon';
import { Badge, Mascot, PageHero } from '@/components/Illustrations';
import { useProgress, rankStats, activityToday } from '@/lib/store';
import { cloudClient } from '@/lib/cloud';

// Opt-in only. Shares a nickname, level, XP, streak and problems solved — never email or study records.
const code = () => Array.from(crypto.getRandomValues(new Uint8Array(6)), (b) => 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'[b % 32]).join('');

export default function Leaderboard() {
  const { state, ready, cloud } = useProgress();
  const [me, setMe] = useState(undefined); // undefined = loading, null = not joined
  const [rows, setRows] = useState([]);
  const [view, setView] = useState('public');
  const [nick, setNick] = useState('');
  const [isPublic, setIsPublic] = useState(true);
  const [join, setJoin] = useState('');
  const [msg, setMsg] = useState('');
  const db = cloudClient();

  const stats = () => {
    const r = rankStats(state);
    return { level: r.level, xp: Math.round(r.points), streak: activityToday(state).streaks.current || 0, solved: Object.values(state.solved || {}).filter((x) => x?.status === 'solved').length, updated_at: new Date().toISOString() };
  };
  const load = useCallback(async () => {
    const { data: { session } } = await db.auth.getSession();
    if (!session) return;
    const mine = await db.from('leaderboard').select('*').eq('user_id', session.user.id).maybeSingle();
    if (mine.error) { setMsg('The leaderboard is not set up on the server yet. It will appear after the next backend deploy.'); setMe(null); return; }
    setMe(mine.data);
    if (mine.data) {
      const up = await db.from('leaderboard').update(stats()).eq('user_id', session.user.id).select().maybeSingle(); // keep my numbers current
      if (up.data) setMe(up.data);
    }
    const all = await db.from('leaderboard').select('user_id,nickname,listed,groups,level,xp,streak,solved,updated_at').order('xp', { ascending: false }).limit(200);
    setRows(all.data || []);
  }, [db, state]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (!ready || !cloud.signedIn) return;
    load();
    const ch = db.channel('board-' + Math.random().toString(36).slice(2)).on('postgres_changes', { event: '*', schema: 'public', table: 'leaderboard' }, () => load()).subscribe();
    return () => { db.removeChannel(ch); };
  }, [ready, cloud.signedIn]); // eslint-disable-line react-hooks/exhaustive-deps

  if (!ready) return <div className="page" aria-busy="true" />;
  const hero = (
    <PageHero eyebrow={<><Icon name="trophy" size={16} />Leaderboard</>} title="Study together" art={<Badge icon="trophy" tier="gold" size={150} />} tone="gold">
      <p>Opt in with a nickname to compare level, XP, streak and problems solved. Use the public board, or create a private group and share its code with friends. Your email and study records are never shown.</p>
    </PageHero>
  );
  if (!cloud.signedIn) return <div className="page">{hero}<div className="card empty-row"><Mascot mood="wave" size={70} /><p>Sign in first, so your rank follows you across devices. <Link href="/account">Sign in →</Link></p></div></div>;

  const save = async (patch) => {
    setMsg('');
    const { data: { session } } = await db.auth.getSession();
    const res = await db.from('leaderboard').upsert({ user_id: session.user.id, ...(me || {}), ...stats(), ...patch }).select().maybeSingle();
    if (res.error) setMsg(/check/.test(res.error.message) ? 'Nickname: 2–24 letters, numbers, spaces, dots, dashes or underscores.' : 'Could not save: ' + res.error.message);
    else { setMe(res.data); load(); }
  };
  const leave = async () => { if (!confirm('Remove yourself from every leaderboard?')) return; await db.from('leaderboard').delete().eq('user_id', me.user_id); setMe(null); setRows([]); };

  if (me === undefined) return <div className="page">{hero}<div className="card skeleton" style={{ height: 120 }} /></div>;
  if (me === null) return (
    <div className="page">{hero}
      <section className="card" style={{ display: 'grid', gap: 12, maxWidth: 520 }}>
        <h2 style={{ fontSize: '1.2rem' }}>Join the leaderboard</h2>
        <label className="field">Nickname<input className="input" value={nick} maxLength={24} onChange={(e) => setNick(e.target.value)} placeholder="e.g. ByteRunner" /></label>
        <label className="check-row"><input type="checkbox" checked={isPublic} onChange={(e) => setIsPublic(e.target.checked)} /><span>Show me on the public board (otherwise only in groups I join)</span></label>
        <button type="button" className="btn primary" style={{ justifySelf: 'start' }} disabled={nick.trim().length < 2} onClick={() => save({ nickname: nick.trim(), listed: isPublic, groups: [] })}>Join</button>
        {msg && <p className="notice" role="status">{msg}</p>}
      </section>
    </div>
  );

  const shown = rows.filter((r) => (view === 'public' ? r.listed : r.groups?.includes(view)));
  return (
    <div className="page">{hero}
      <div className="filters" role="tablist" aria-label="Boards" style={{ marginBottom: 14 }}>
        <button type="button" role="tab" className="filter" aria-selected={view === 'public'} aria-pressed={view === 'public'} onClick={() => setView('public')}>Public</button>
        {me.groups.map((g) => <button key={g} type="button" role="tab" className="filter" aria-selected={view === g} aria-pressed={view === g} onClick={() => setView(g)}>Group {g}</button>)}
      </div>
      <section className="card board">
        {shown.length ? shown.map((r, n) => (
          <motion.div key={r.user_id} layout className={'board-row' + (r.user_id === me.user_id ? ' me' : '')}>
            <span className={'rank r' + (n + 1)}>{n + 1}</span>
            <span style={{ flex: 1, minWidth: 0 }}><b>{r.nickname}</b>{r.user_id === me.user_id && <span className="pill accent" style={{ marginLeft: 6 }}>You</span>}<br /><span className="count">Level {r.level} · {r.streak}-day streak · {r.solved} solved</span></span>
            <b className="count" style={{ fontSize: '.95rem' }}>{r.xp} XP</b>
          </motion.div>
        )) : <p className="muted">{view === 'public' ? 'Nobody is on the public board yet.' : 'Share code ' + view + ' with friends so they can join this group.'}</p>}
      </section>
      <section className="grid-2" style={{ marginTop: 18 }}>
        <div className="card" style={{ display: 'grid', gap: 10 }}>
          <h3>Private groups</h3>
          <p className="muted">Up to 5 groups. Share a code with friends; only members see private profiles.</p>
          <div className="chips">
            <button type="button" className="btn small primary" disabled={me.groups.length >= 5} onClick={() => { const g = code(); save({ groups: [...me.groups, g] }); setView(g); }}>Create a group</button>
            <input className="input" style={{ width: 130 }} value={join} maxLength={6} onChange={(e) => setJoin(e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, ''))} placeholder="CODE" aria-label="Group code to join" />
            <button type="button" className="btn small" disabled={join.length !== 6 || me.groups.includes(join) || me.groups.length >= 5} onClick={() => { save({ groups: [...me.groups, join] }); setView(join); setJoin(''); }}>Join</button>
          </div>
          {me.groups.map((g) => <div key={g} className="row"><span><b>{g}</b></span><button type="button" className="btn small" onClick={() => { save({ groups: me.groups.filter((x) => x !== g) }); setView('public'); }}>Leave</button></div>)}
        </div>
        <div className="card" style={{ display: 'grid', gap: 10 }}>
          <h3>My profile</h3>
          <p>{me.nickname} · {me.listed ? 'on the public board' : 'groups only'}</p>
          <div className="chips">
            <button type="button" className="btn small" onClick={() => save({ listed: !me.listed })}>{me.listed ? 'Hide from public board' : 'Show on public board'}</button>
            <button type="button" className="btn small" onClick={leave}>Leave leaderboard</button>
          </div>
          <p className="count">Your numbers update each time you open this page.</p>
        </div>
      </section>
      {msg && <p className="notice" role="status">{msg}</p>}
    </div>
  );
}
