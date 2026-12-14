import Link from '@/components/Link';
import { useLocation } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { useEffect, useRef, useState } from 'react';
import Icon from './Icon';
import Reminders from './Reminders';
import { ScrollProgress } from './Motion';
import { Flame, Gem } from './Illustrations';
import { useNavigate } from 'react-router-dom';
import { primaryNav, sectionGroups, tabNav } from '@/lib/sections';
import { useTheme } from '@/lib/theme';
import { rankStats, studyStreak, useProgress } from '@/lib/store';

const same = (path, href) => (href === '/' ? path === '/' : path.startsWith(href));
const spring = { type: 'spring', stiffness: 520, damping: 38 };

export default function Shell({ children }) {
  const path = useLocation().pathname;
  const [open, setOpen] = useState(false);
  const { theme, toggle } = useTheme();
  const { state, ready, cloud, storageFull } = useProgress();
  const stats = ready ? rankStats(state) : null;
  const streak = ready ? studyStreak(state) : 0;
  const menuButton = useRef(null);

  useEffect(() => { setOpen(false); }, [path]);
  const navigate = useNavigate();
  // A password-reset link signs you in; take you straight to choose a new password.
  useEffect(() => { if (cloud.recovery) navigate('/account'); }, [cloud.recovery]); // eslint-disable-line
  useEffect(() => {
    if (!open) return;
    const onKey = (e) => { if (e.key === 'Escape') { setOpen(false); menuButton.current?.focus(); } };
    document.addEventListener('keydown', onKey);
    document.querySelector('.sections a')?.focus();
    return () => document.removeEventListener('keydown', onKey);
  }, [open]);

  // Celebrate a level-up once, when it happens on this device or arrives from another one.
  const [toast, setToast] = useState(null);
  const lastLevel = useRef(null);
  useEffect(() => {
    if (!stats) return;
    if (lastLevel.current && stats.level > lastLevel.current) {
      setToast('Level ' + stats.level + ' reached');
      const t = setTimeout(() => setToast(null), 2800);
      lastLevel.current = stats.level;
      return () => clearTimeout(t);
    }
    lastLevel.current = stats.level;
  }, [stats?.level]); // eslint-disable-line react-hooks/exhaustive-deps

  const signedIn = cloud.signedIn;
  const initials = signedIn ? cloud.email.slice(0, 2).toUpperCase() : null;

  return (
    <>
      <a className="skip" href="#main">Skip to content</a>
      <Reminders />
      <ScrollProgress />
      <header className="topbar">
        <div className="topbar-row">
          <Link className="brand" href="/"><motion.span className="brand-mark" whileHover={{ rotate: -8, scale: 1.06 }} whileTap={{ scale: 0.92 }}><Icon name="mountain" /></motion.span><span className="brand-name">Campus to Code</span></Link>
          <nav className="primary-nav" aria-label="Main sections">
            {primaryNav.map((n) => {
              const on = same(path, n.href);
              return (
                <Link key={n.href} href={n.href} className="nav-link" title={n.label} aria-current={on ? 'page' : undefined}>
                  {on && <motion.span layoutId="nav-blob" className="nav-blob" transition={spring} />}
                  <Icon name={n.icon} size={18} /><span>{n.label}</span>
                </Link>
              );
            })}
            <button ref={menuButton} type="button" className="menu-btn wide" aria-expanded={open} aria-controls="all-sections" onClick={() => setOpen((o) => !o)}>
              <Icon name="grid" size={18} />All sections
              <motion.span animate={{ rotate: open ? 180 : 0 }} style={{ display: 'grid' }}><Icon name="chevron" size={16} /></motion.span>
            </button>
          </nav>
          <div className="tools">
            {stats && <Link href="/progress" className="chip flame" aria-label={streak + ' day study streak'}><Flame lit={streak > 0} size={16} />{streak}</Link>}
            {stats && <Link href="/progress" className="chip xp" aria-label={'Level ' + stats.level + ', ' + stats.points + ' XP'}><Gem size={16} />Lv {stats.level} · {stats.points} XP</Link>}
            <button type="button" className="icon-btn" onClick={toggle} aria-label={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'} title={theme === 'dark' ? 'Light theme' : 'Dark theme'}>
              <AnimatePresence mode="wait" initial={false}>
                <motion.span key={theme} initial={{ rotate: -90, opacity: 0 }} animate={{ rotate: 0, opacity: 1 }} exit={{ rotate: 90, opacity: 0 }} transition={{ duration: .2 }} style={{ display: 'grid' }}>
                  <Icon name={theme === 'dark' ? 'sun' : 'moon'} />
                </motion.span>
              </AnimatePresence>
            </button>
            <Link href="/account" className="avatar" title={cloud.status} aria-label={signedIn ? 'Account, ' + cloud.status : 'Sign in to sync your progress'}>
              {signedIn ? initials : <><Icon name="user" size={18} /><span>Sign in</span></>}
            </Link>
          </div>
        </div>
        <AnimatePresence>
          {open && (
            <motion.div id="all-sections" className="sections" initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: .22, ease: [.2, .8, .2, 1] }}>
              <nav className="sections-inner" aria-label="All sections">
                {sectionGroups.map((g, gi) => (
                  <section key={g.key} className={'sec-group ' + g.key}>
                    <h2>{g.title}</h2>
                    {g.items.map((it, i) => {
                      const inner = <><span className="sec-tile"><Icon name={it.icon} /></span><span><b>{it.label}{it.classic && <span className="classic-tag">Classic</span>}</b><small>{it.desc}</small></span></>;
                      return (
                        <motion.div key={it.label} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: .025 * (gi * 3 + i) }}>
                          {it.classic
                            ? <a className="sec-link" href={it.href}>{inner}</a>
                            : <Link className="sec-link" href={it.href} aria-current={same(path, it.href) ? 'page' : undefined} onClick={() => setOpen(false)}>{inner}</Link>}
                        </motion.div>
                      );
                    })}
                  </section>
                ))}
              </nav>
            </motion.div>
          )}
        </AnimatePresence>
      </header>
      <AnimatePresence>{open && <motion.div className="menu-scrim" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setOpen(false)} />}</AnimatePresence>

      <main id="main" tabIndex={-1}>
        <motion.div key={path} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: .35, ease: [.2, .8, .2, 1] }}>
          {storageFull && <p className="notice error" role="status" style={{ maxWidth: 1240, margin: '16px auto 0' }}>This device is out of storage, so new progress may not be saved. Sign in so it is kept in your account.</p>}
          {children}
        </motion.div>
      </main>
      <footer className="foot"><span>Campus to Code · placement prep</span>{cloud.signedIn && <span>{cloud.status}</span>}</footer>

      <nav className="tabbar" aria-label="Quick sections">
        {tabNav.map((t) => {
          const on = same(path, t.href);
          return (
            <Link key={t.href} href={t.href} className="tab" aria-current={on ? 'page' : undefined}>
              {on && <motion.span layoutId="tab-blob" className="tab-blob" transition={spring} />}
              <motion.span whileTap={{ scale: 0.8 }} animate={on ? { y: [0, -3, 0] } : { y: 0 }} transition={{ duration: 0.35 }} style={{ display: 'grid' }}><Icon name={t.icon} size={22} /></motion.span><span>{t.label}</span>
            </Link>
          );
        })}
        <button type="button" className="tab" aria-expanded={open} aria-controls="all-sections" onClick={() => setOpen((o) => !o)}>
          {open && <motion.span layoutId="tab-blob" className="tab-blob" transition={spring} />}
          <Icon name="grid" size={22} /><span>More</span>
        </button>
      </nav>

      <AnimatePresence>
        {toast && (
          <motion.div className="toast" role="status" initial={{ opacity: 0, y: 20, x: '-50%', scale: .9 }} animate={{ opacity: 1, y: 0, x: '-50%', scale: 1 }} exit={{ opacity: 0, y: 10, x: '-50%' }}>
            <Icon name="trophy" />{toast}
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
