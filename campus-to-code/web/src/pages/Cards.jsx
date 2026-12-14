import { useEffect, useMemo, useState } from 'react';
import Link from '@/components/Link';
import { useLocation } from 'react-router-dom';
import { AnimatePresence, motion, useMotionValue, useTransform } from 'framer-motion';
import Icon from '@/components/Icon';
import { Mascot } from '@/components/Illustrations';
import { PageHero, Scene } from '@/components/Illustrations';
import { useProgress } from '@/lib/store';
import { plan, strands, courses, dailyUnits, actAdd } from '@/lib/shared';
import { todayIndex, stamp, trackName } from '@/lib/dates';

const levels = [1, 3, 7, 14, 30];
function cardFor(track, index) {
  const unit = courses[track]?.[index];
  if (unit) return { title: unit.title, front: [unit.context, unit.prompt].filter(Boolean).join(' '), back: unit.answer + '. ' + unit.method };
  const item = strands[track]?.items[index];
  return item ? { title: item.title, front: item.front, back: item.back } : null;
}
// Same deck as the classic edition: the plan day's four topics plus its daily units.
function todayDeck(review) {
  const day = todayIndex(), d = plan[day];
  const cards = [['quant', d.q], ['logic', d.l], ['english', d.e], ['technical', d.tech]];
  const extras = dailyUnits(plan, day).map((u) => [u.subject, courses[u.subject].indexOf(u)]);
  if (d.mode === 'light') return extras;
  if (d.mode === 'rest') return cards.filter(([t, i]) => review[t + '-' + i]?.due <= stamp());
  return [...cards, ...extras];
}
const dueDeck = (review) => Object.entries(review).filter(([, r]) => r?.due <= stamp()).map(([id]) => { const [t, i] = id.split('-'); return [t, Number(i)]; }).filter(([t, i]) => cardFor(t, i));

export default function Cards() {
  const { state, ready, update } = useProgress();
  const [mode, setMode] = useState('today');
  const [pos, setPos] = useState(0);
  const [open, setOpen] = useState(false);
  const [session, setSession] = useState({ known: 0, again: 0 });
  const { search } = useLocation();
  useEffect(() => { if (new URLSearchParams(search).get('due')) setMode('due'); }, [search]);
  // The deck is fixed when the mode changes so rating a card does not reshuffle it.
  const deck = useMemo(() => (ready ? (mode === 'due' ? dueDeck(state.review) : todayDeck(state.review)) : []), [ready, mode]); // eslint-disable-line
  const x = useMotionValue(0);
  const rotate = useTransform(x, [-200, 200], [-12, 12]);
  const knowOpacity = useTransform(x, [20, 120], [0, 1]);
  const againOpacity = useTransform(x, [-120, -20], [1, 0]);

  function rate(known) {
    const [track, index] = deck[pos];
    const id = track + '-' + index;
    update((s) => {
      const cur = s.review[id];
      const level = known && cur ? Math.min(cur.level + 1, levels.length - 1) : 0;
      s.review[id] = { level, due: stamp() + levels[level] };
      actAdd(s, 'card', id, cardFor(track, index).title, { ok: known });
    });
    setSession((v) => ({ known: v.known + (known ? 1 : 0), again: v.again + (known ? 0 : 1) }));
    setOpen(false); x.set(0);
    setPos(pos + 1);
  }
  useEffect(() => {
    const onKey = (e) => {
      if (pos >= deck.length) return;
      if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); setOpen((o) => !o); }
      if (open && e.key === 'ArrowRight') rate(true);
      if (open && e.key === 'ArrowLeft') rate(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });
  if (!ready) return <div className="page" aria-busy="true" />;
  const due = dueDeck(state.review).length;
  const finished = pos >= deck.length;
  const card = !finished ? cardFor(...deck[pos]) : null;
  const level = !finished ? state.review[deck[pos].join('-')]?.level : null;

  return (
    <div className="page">
      <PageHero eyebrow={<><Icon name="layers" size={16} />Flashcards</>} title="Recall first, then flip" art={<Scene name="cards" size={210} />} tone="blue"><p>Say the answer out loud, flip, then swipe right if you knew it. Known cards come back after 1, 3, 7, 14 and 30 days; missed ones tomorrow.</p></PageHero>
      <div className="filters" role="group" aria-label="Deck">
        <button type="button" className="filter" aria-pressed={mode === 'today'} onClick={() => { setMode('today'); setPos(0); setOpen(false); }}>Today’s deck</button>
        <button type="button" className="filter" aria-pressed={mode === 'due'} onClick={() => { setMode('due'); setPos(0); setOpen(false); }}>Due for review · {due}</button>
      </div>
      <div className="lesson">
        {!finished && (
          <div className="lesson-top">
            <div className="bar"><motion.span animate={{ width: (pos / deck.length) * 100 + '%' }} /></div>
            <span className="pill">{pos + 1} / {deck.length}</span>
          </div>
        )}
        {finished ? (
          <motion.section className="card" initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} style={{ display: 'grid', gap: 14, justifyItems: 'center', textAlign: 'center' }}>
            <Mascot mood={deck.length ? 'cheer' : 'sleepy'} size={130} />
            <h2 style={{ fontSize: '1.6rem' }}>{deck.length ? 'Deck finished' : mode === 'due' ? 'Nothing is due' : 'No cards today'}</h2>
            <p className="muted">{deck.length ? session.known + ' known · ' + session.again + ' coming back tomorrow' : 'Open the library to read any topic, or come back tomorrow.'}</p>
            <div style={{ display: 'flex', gap: 10 }}><Link className="btn primary" href="/">Back to Today</Link>{deck.length > 0 && <button className="btn" type="button" onClick={() => { setPos(0); setSession({ known: 0, again: 0 }); }}>Go again</button>}</div>
          </motion.section>
        ) : (
          <>
            <div className="deck">
              {deck.length - pos > 1 && <div className="under" />}
              <AnimatePresence mode="popLayout">
                <motion.div key={pos} className="flash" role="button" tabIndex={0} aria-pressed={open} aria-label={card.title + ' flashcard, ' + (open ? 'answer side' : 'question side') + '. Space flips.'}
                  style={{ x, rotate }} drag={open ? 'x' : false} dragConstraints={{ left: 0, right: 0 }} dragElastic={0.9}
                  onDragEnd={(_, info) => { if (info.offset.x > 120) rate(true); else if (info.offset.x < -120) rate(false); }}
                  initial={{ opacity: 0, y: 30, scale: 0.95 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, scale: 0.9 }}
                  onClick={() => setOpen((o) => !o)}>
                  <motion.div style={{ position: 'absolute', inset: 0, transformStyle: 'preserve-3d' }} animate={{ rotateY: open ? 180 : 0 }} transition={{ type: 'spring', stiffness: 260, damping: 26 }}>
                    <div className="flash-face" aria-hidden={open}>
                      <p className="eyebrow">{trackName(deck[pos][0])} · {card.title}</p>
                      <p className="flash-q">{card.front}</p>
                      <span className="muted" style={{ alignSelf: 'end', fontSize: '.85rem' }}><Icon name="refresh" size={14} /> Tap or press Space to flip</span>
                    </div>
                    <div className="flash-face flash-back" aria-hidden={!open}>
                      <p className="eyebrow">Answer{level != null ? ' · review level ' + (level + 1) + ' of 5' : ''}</p>
                      <p style={{ fontSize: '1.05rem' }}>{card.back}</p>
                      <motion.span className="pill good" style={{ opacity: knowOpacity, position: 'absolute', top: 16, right: 16 }}>Got it</motion.span>
                      <motion.span className="pill" style={{ opacity: againOpacity, position: 'absolute', top: 16, left: 16, background: 'var(--bad-soft)', color: 'var(--bad)' }}>Again</motion.span>
                    </div>
                  </motion.div>
                </motion.div>
              </AnimatePresence>
            </div>
            <div className="rate">
              <button type="button" className="btn" disabled={!open} onClick={() => rate(false)}>← Again tomorrow</button>
              <button type="button" className="btn primary" disabled={!open} onClick={() => rate(true)}>Got it →</button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
