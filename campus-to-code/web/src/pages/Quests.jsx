import { useState } from 'react';
import { useParams } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import Link from '@/components/Link';
import Icon from '@/components/Icon';
import { Badge, Chest, Gem, Mascot, PageHero } from '@/components/Illustrations';
import { Item, Stagger } from '@/components/Motion';
import { useProgress } from '@/lib/store';
import { stamp } from '@/lib/dates';
import { careerRoutes, missionsById, freeCredentials, questScore, questXP, questNext, markQuest, resumeText, proofURL, buildBrief, units, labs, arithmetic, roadStages } from '@/lib/shared';

// Same records as the classic quests: questWins, questReviews, buildTasks, credentials, careerPrefs, studyNotes.
const picks = { placement: ['problem_solving_basic', 'sql_intermediate', 'java_basic'], engineer: ['python', 'ai', 'agents'], fde: ['sql_intermediate', 'cloud-computing-fundamentals', 'agents'] };
const courseRoute = { Aptitude: 'quant', Reasoning: 'logic', English: 'english' };
const missionIcon = { numbers: 'percent', py: 'code', dsa: 'grid', sql: 'layers', java: 'book', c: 'shield', systems: 'bars', english: 'news', ml: 'brain', eval: 'target', agent: 'sparkles', field: 'briefcase' };
const role = (s) => (careerRoutes[s.careerPrefs?.role] ? s.careerPrefs.role : 'placement');
const order = (s) => careerRoutes[role(s)][1].split(' ');
const builds = (s, id) => missionsById[id].steps.filter((_, i) => s.buildTasks[id + '-' + i]).length;

function download(name, text) {
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([text + '\n'], { type: 'text/plain;charset=utf-8' }));
  a.download = name; a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 2000);
}

// Turn a classic study reference into a React route and label.
function studyLink(ref, s) {
  const unit = units.find((u) => u.id === ref);
  if (unit) return { href: '/learn/' + (courseRoute[unit.subject] || unit.subject), label: unit.title, done: !!s.studied[ref] };
  const [kind, idx, slug] = ref.split('/');
  if (kind === '#coding') return { href: '/code/' + idx, label: labs[idx][0], done: !!s.passed[idx] };
  if (kind === '#math') return { href: '/learn/quant', label: arithmetic[idx][0], done: !!s.studied['quantPath' + idx] };
  const stage = roadStages.find((x) => x.id === slug);
  return { href: '/roadmap/' + idx, label: stage?.title || slug, done: !!s.studied['gate-' + slug] };
}

export default function Quests() {
  const { id, cid, area } = useParams();
  const { ready } = useProgress();
  if (!ready) return <div className="page" aria-busy="true" />;
  if (id && missionsById[id]) return <Mission key={id} id={id} />;
  if (cid) { const c = freeCredentials.find((x) => x.id === cid); if (c) return <Credential c={c} />; }
  return <QuestHome area={['credentials', 'resume'].includes(area) ? area : 'map'} />;
}

function Tabs({ area }) {
  return (
    <div className="filters" role="tablist" aria-label="Career quest sections" style={{ marginBottom: 18 }}>
      {[['/quests', 'map', 'Skill map'], ['/quests/credentials', 'credentials', 'Free credentials'], ['/quests/resume', 'resume', 'My résumé']].map(([href, k, label]) => (
        <Link key={k} href={href} role="tab" className="filter" aria-selected={area === k} aria-pressed={area === k}>{label}</Link>
      ))}
    </div>
  );
}

function QuestHome({ area }) {
  const { state, update } = useProgress();
  const ids = order(state);
  const next = questNext(state, ids, stamp());
  const solved = ids.filter((k) => questScore(state, k) === 3).length;
  const built = ids.filter((k) => builds(state, k) === 3).length;
  const earned = freeCredentials.filter((c) => state.credentials[c.id]?.earned);
  return (
    <div className="page">
      <PageHero eyebrow={<><Icon name="trophy" size={16} />Career quests</>} title={area === 'map' ? 'Level up for your role' : area === 'credentials' ? 'Free credentials' : 'My résumé'} art={<Chest open={solved > 0} size={170} />} tone="gold">
        <p>Twelve missions mix a real-world scenario, three checks with spaced recall, a portfolio build and an interview question. Pick a role to reorder them.</p>
        <div className="chips">
          <span className="gem-chip"><Gem size={16} />{questXP(state)} quest XP</span>
          <span className="pill"><Icon name="trophy" size={14} />{solved} / 12 solved</span>
          <span className="pill"><Icon name="code" size={14} />{built} / 12 built</span>
          <span className="pill"><Icon name="star" size={14} />{earned.length} credentials</span>
        </div>
      </PageHero>
      <Tabs area={area} />
      {area !== 'resume' && (
        <div className="filters" role="group" aria-label="Role priorities" style={{ marginBottom: 18 }}>
          {Object.entries(careerRoutes).map(([k, [name]]) => <button key={k} type="button" className="filter" aria-pressed={role(state) === k} onClick={() => update((s) => { s.careerPrefs.role = k; })}><Icon name="briefcase" size={16} /> {name}</button>)}
        </div>
      )}
      {area === 'map' && (
        <>
          <motion.section className="card quest-next" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}>
            <Mascot mood="wave" size={110} />
            <div style={{ flex: 1, minWidth: 220 }}>
              <p className="eyebrow">{next.due ? 'Recall · ' + next.due + ' due today' : 'Next challenge'}</p>
              <h2>{missionsById[next.id].name}</h2>
              <p className="muted">{missionsById[next.id].brief}</p>
            </div>
            <Link href={'/quests/m/' + next.id} className="btn primary">{next.due ? 'Review now' : 'Start check ' + (next.i + 1)}<Icon name="arrow" size={18} /></Link>
          </motion.section>
          <p className="muted" style={{ margin: '18px 0 12px' }}>Play in any order. Each first solve earns 10 XP. Solved checks come back after 1, 3 and 7 days; a miss returns the next day.</p>
          <Stagger className="dir-grid">
            {ids.map((k, n) => {
              const m = missionsById[k], sc = questScore(state, k), b = builds(state, k);
              return (
                <Item key={k} as={Link} href={'/quests/m/' + k} className={'card dir-card quest-tile' + (k === next.id ? ' current' : '')}>
                  <div className="row">
                    {sc === 3 ? <Badge icon={missionIcon[k]} tier={b === 3 ? 'gold' : 'silver'} size={48} /> : <span className="stat-tile tone-accent"><Icon name={missionIcon[k]} /></span>}
                    <span className="pips" aria-label={sc + ' of 3 solved'}>{m.checks.map((_, j) => <i key={j} className={state.questWins[k + '-' + j] ? 'lit' : ''} />)}</span>
                  </div>
                  <span className="count">{String(n + 1).padStart(2, '0')} · {m.skill}</span>
                  <h3>{m.name}</h3>
                  <span className="count">{sc}/3 checks · {b}/3 build steps</span>
                </Item>
              );
            })}
          </Stagger>
        </>
      )}
      {area === 'credentials' && <Credentials />}
      {area === 'resume' && <Resume />}
    </div>
  );
}

function credStatus(v) { return v?.earned ? 'Earned' : v?.started ? 'In progress' : 'Explore'; }
function CredCard({ c }) {
  const { state } = useProgress();
  const v = state.credentials[c.id];
  return (
    <Item as={Link} href={'/quests/c/' + c.id} className="card dir-card">
      <div className="row"><span className="count">{c.provider}</span><span className={'pill' + (v?.earned ? ' good' : '')}>{credStatus(v)}</span></div>
      <h3>{c.title}</h3>
      <span className="count">{c.kind} · {c.duration}</span>
      <p className="muted clamp">{c.fit}</p>
    </Item>
  );
}
function Credentials() {
  const { state } = useProgress();
  const top = picks[role(state)];
  const going = freeCredentials.filter((c) => state.credentials[c.id]?.started && !state.credentials[c.id]?.earned);
  return (
    <>
      <p className="muted">Pick one credential that fits a vacancy and pair it with a working demo. Every route listed has a no-fee option; check the provider’s current terms before you start.</p>
      {going.length > 0 && <><h2 className="section-title">In progress</h2><Stagger className="dir-grid">{going.map((c) => <CredCard key={c.id} c={c} />)}</Stagger></>}
      <h2 className="section-title">Top picks for {careerRoutes[role(state)][0]}</h2>
      <Stagger className="dir-grid">{top.map((k) => <CredCard key={k} c={freeCredentials.find((c) => c.id === k)} />)}</Stagger>
      <h2 className="section-title">More free options</h2>
      <Stagger className="dir-grid">{freeCredentials.filter((c) => !top.includes(c.id)).map((c) => <CredCard key={c.id} c={c} />)}</Stagger>
    </>
  );
}

function Resume() {
  const { state } = useProgress();
  const earned = freeCredentials.filter((c) => state.credentials[c.id]?.earned);
  const report = resumeText(state.credentials);
  const projects = order(state).filter((k) => builds(state, k) || state.studyNotes['build-' + k]);
  return (
    <div className="grid-2">
      <section className="card" style={{ display: 'grid', gap: 12 }}>
        <p className="eyebrow">Self-reported · {earned.length} earned</p>
        <h2>Credentials</h2>
        <p className="muted">Keep one or two relevant credentials. Open each public link in a signed-out window before applying.</p>
        {report ? <><pre className="code" style={{ whiteSpace: 'pre-wrap' }}>{report}</pre><button type="button" className="btn" onClick={() => download('credentials.txt', report)}><Icon name="arrow" size={16} />Download .txt</button></>
          : <Link href="/quests/credentials" className="btn primary">Explore free credentials →</Link>}
      </section>
      <section className="card" style={{ display: 'grid', gap: 12 }}>
        <h2>Project notebook</h2>
        <p className="muted">For each project, state the problem, your contribution, a measured result and a limitation.</p>
        {projects.length ? projects.map((k) => (
          <div key={k} className="item" style={{ display: 'grid', gap: 4 }}>
            <Link href={'/quests/m/' + k}><b>{missionsById[k].build}</b> · {builds(state, k)} / 3</Link>
            <p className="muted">{state.studyNotes['build-' + k] || 'Add your interview answer in the mission.'}</p>
          </div>
        )) : <Link href="/quests" className="btn">Pick your first build →</Link>}
      </section>
    </div>
  );
}

function Mission({ id }) {
  const { state, update } = useProgress();
  const m = missionsById[id];
  const firstOpen = m.checks.findIndex((_, j) => !state.questWins[id + '-' + j]);
  const [i, setI] = useState(firstOpen < 0 ? 0 : firstOpen);
  const [fb, setFb] = useState(null);
  const [question, answers, correct, why] = m.checks[i];
  const opts = answers.split('|');
  const key = id + '-' + i;
  const due = state.questReviews[key]?.due != null ? state.questReviews[key].due - stamp() : null;
  const certs = freeCredentials.filter((c) => c.mission === id);
  const next = questNext(state, order(state), stamp());

  const answer = (j) => {
    let res;
    update((s) => { res = markQuest(s, id, i, j, stamp()); });
    setFb({ ...res, j });
  };
  const goto = (j) => { setI(j); setFb(null); };

  return (
    <div className="page">
      <p><Link href="/quests" className="muted">← Skill map</Link></p>
      <PageHero eyebrow={<><Icon name={missionIcon[id]} size={16} />{m.skill} · {questScore(state, id)} / 3 solved</>} title={m.name} art={questScore(state, id) === 3 ? <Badge icon={missionIcon[id]} tier="gold" size={130} /> : <Mascot mood="think" size={150} />} tone="gold">
        <p>{m.brief}</p>
      </PageHero>
      <div className="grid-2">
        <section className="card quiz-card" style={{ display: 'grid', gap: 14 }}>
          <div className="filters" role="tablist" aria-label="Checks">
            {m.checks.map((_, j) => <button key={j} type="button" role="tab" className="filter" aria-selected={i === j} aria-pressed={i === j} onClick={() => goto(j)}>{state.questWins[id + '-' + j] ? '✓ ' : ''}Check {j + 1}</button>)}
          </div>
          <AnimatePresence mode="wait">
            <motion.div key={i} initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} style={{ display: 'grid', gap: 10 }}>
              <h2 className="question">{question}</h2>
              <div className="choices">
                {opts.map((o, j) => {
                  const cls = !fb ? '' : j === correct ? ' correct' : j === fb.j ? ' incorrect' : '';
                  return <motion.button key={j} type="button" className={'choice' + cls} disabled={!!fb} whileTap={{ scale: 0.98 }} animate={fb && fb.j === j && !fb.correct ? { x: [0, -6, 6, -3, 3, 0] } : {}} onClick={() => answer(j)}><kbd>{String.fromCharCode(65 + j)}</kbd><span>{o}</span></motion.button>;
                })}
              </div>
            </motion.div>
          </AnimatePresence>
          <AnimatePresence>
            {fb && (
              <motion.div className={'sheet ' + (fb.correct ? 'good' : 'bad')} role="status" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} style={{ display: 'flex', gap: 12, alignItems: 'flex-start', flexWrap: 'wrap' }}>
                <Mascot mood={fb.correct ? 'cheer' : 'oops'} size={64} />
                <div style={{ flex: 1, minWidth: 200, display: 'grid', gap: 6 }}>
                  <b>{fb.correct ? (fb.xp ? 'Correct · +10 XP' : 'Correct · replay') : 'Not yet · no XP lost'}</b>
                  <p>{why}</p>
                  {fb.correct && due != null && <p className="muted">Recall in {due} day{due === 1 ? '' : 's'}.</p>}
                  <div className="chips">
                    {fb.correct
                      ? (i < 2 ? <button type="button" className="btn primary small" onClick={() => goto(i + 1)}>Check {i + 2} →</button>
                        : next.id !== id ? <Link href={'/quests/m/' + next.id} className="btn primary small" onClick={() => setFb(null)}>Next · {missionsById[next.id].name} →</Link> : <Link href="/quests" className="btn primary small">Skill map →</Link>)
                      : <button type="button" className="btn small" onClick={() => setFb(null)}>Try again</button>}
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
          {!fb && <p className="muted">{state.questWins[key] ? 'Already solved' + (due > 0 ? ' · recall in ' + due + ' day' + (due === 1 ? '' : 's') : ' · recall due') : 'First solve earns 10 XP.'}</p>}
        </section>
        <aside style={{ display: 'grid', gap: 16 }}>
          <section className="card" style={{ display: 'grid', gap: 8 }}>
            <h3><Icon name="book" size={18} /> Study the idea</h3>
            {m.study.map((ref) => { const l = studyLink(ref, state); return <Link key={ref} href={l.href} className="item">{l.done ? <Icon name="check" size={16} /> : <Icon name="arrow" size={16} />}<span>{l.label}</span></Link>; })}
          </section>
          {certs.length > 0 && (
            <section className="card" style={{ display: 'grid', gap: 8 }}>
              <h3><Icon name="star" size={18} /> Free credentials</h3>
              {certs.map((c) => <Link key={c.id} href={'/quests/c/' + c.id} className="item"><span>{c.provider} · {c.title}</span></Link>)}
            </section>
          )}
        </aside>
      </div>

      <section className="card" style={{ display: 'grid', gap: 12, marginTop: 20 }}>
        <p className="eyebrow">Portfolio mission · {builds(state, id)} / 3</p>
        <h2>{m.build}</h2>
        {m.steps.map((step, j) => (
          <label key={j} className="check-row">
            <input type="checkbox" checked={!!state.buildTasks[id + '-' + j]} onChange={(e) => update((s) => { s.buildTasks[id + '-' + j] = e.target.checked; })} />
            <span>{step}</span>
          </label>
        ))}
        <h3>Interview follow-up</h3>
        <p>{m.ask}</p>
        <textarea className="input" rows={4} value={state.studyNotes['build-' + id] || ''} onChange={(e) => update((s) => { s.studyNotes['build-' + id] = e.target.value; })} placeholder="Your answer, demo link and measured result…" aria-label="Interview answer and project notes" />
        <div className="chips"><button type="button" className="btn" onClick={() => download('project-' + id + '.md', buildBrief(id, state))}><Icon name="arrow" size={16} />Download project brief (.md)</button></div>
      </section>
    </div>
  );
}

function Credential({ c }) {
  const { state, update } = useProgress();
  const v = state.credentials[c.id] || {};
  const m = missionsById[c.mission];
  const [url, setUrl] = useState(v.url || '');
  const [month, setMonth] = useState(v.month || '');
  const [msg, setMsg] = useState('');
  const max = new Date(stamp() * 86400000).toISOString().slice(0, 7);
  const save = () => {
    const link = proofURL(url);
    if (!link) return setMsg('Enter a public HTTPS link without sign-in details.');
    if (month && (!/^\d{4}-(0[1-9]|1[0-2])$/.test(month) || month > max)) return setMsg('Use a past or current issue month.');
    update((s) => { s.credentials[c.id] = { started: true, earned: true, url: link, month }; });
    setMsg('Added to My résumé.');
  };
  return (
    <div className="page">
      <p><Link href="/quests/credentials" className="muted">← Free credentials</Link></p>
      <PageHero eyebrow={<><Icon name="star" size={16} />{c.provider} · {c.kind}</>} title={c.title} art={<Badge icon="star" tier={v.earned ? 'gold' : 'teal'} won={!!v.earned} size={130} />} tone="gold">
        <p>{c.duration} · free credential route</p>
      </PageHero>
      <div className="grid-2">
        <div style={{ display: 'grid', gap: 16 }}>
          <section className="card" style={{ display: 'grid', gap: 10 }}>
            <h2>Why choose it?</h2><p>{c.fit}</p>
            <h3>What the provider requires</h3><p>{c.criteria}</p>
            <div className="chips">
              <a className="btn primary" href={c.start} target="_blank" rel="noopener noreferrer"><Icon name="external" size={16} />Open provider</a>
              {c.terms !== c.start && <a className="btn" href={c.terms} target="_blank" rel="noopener noreferrer"><Icon name="external" size={16} />{c.id === 'agents' ? 'Final challenge' : 'Check terms'}</a>}
            </div>
          </section>
          <section className="card" style={{ display: 'grid', gap: 10 }}>
            <p className="eyebrow">Companion project · optional</p>
            <h3>{m.build}</h3><p className="muted">{m.steps[0]}</p>
            <div className="row"><span className="count">Checks {questScore(state, c.mission)} / 3</span><span className="count">Build {builds(state, c.mission)} / 3</span></div>
            <Link href={'/quests/m/' + c.mission} className="btn">Open mission →</Link>
          </section>
        </div>
        <section className="card" style={{ display: 'grid', gap: 12 }}>
          <h2>My record</h2>
          <p className="muted">Only the provider can issue an award. This record is self-reported and gives no XP.</p>
          <button type="button" className="btn" aria-pressed={!!(v.started || v.earned)} disabled={v.earned} onClick={() => update((s) => { s.credentials[c.id] = { ...v, started: !v.started }; })}>{v.earned ? 'Earned ✓' : v.started ? 'Tracking · stop tracking' : 'Start tracking'}</button>
          <label className="field">Public proof URL<input className="input" type="url" value={url} maxLength={1000} placeholder="https://…" onChange={(e) => setUrl(e.target.value)} /></label>
          <label className="field">Issue month (optional)<input className="input" type="month" max={max} value={month} onChange={(e) => setMonth(e.target.value)} /></label>
          <p className="muted" style={{ fontSize: '.85rem' }}>Use the public link the provider issued. Never paste a login link or private token.</p>
          <div className="chips">
            <button type="button" className="btn primary" onClick={save}>{v.earned ? 'Update record' : 'Save as earned'}</button>
            {v.earned && <button type="button" className="btn" onClick={() => { update((s) => { s.credentials[c.id] = { started: true }; }); setMsg('Marked as not earned.'); }}>Undo earned</button>}
            {v.earned && proofURL(v.url) && <a className="btn" href={proofURL(v.url)} target="_blank" rel="noopener noreferrer">View proof</a>}
          </div>
          {msg && <p role="status" className="muted">{msg}</p>}
        </section>
      </div>
    </div>
  );
}
