import { animate, motion, useInView, useMotionValue, useScroll, useSpring, useTransform } from 'framer-motion';
import { useEffect, useRef } from 'react';

const ease = [0.2, 0.8, 0.2, 1];
// `as` may be a tag name or a component such as Link; motion versions of components are created once and reused.
const made = new WeakMap();
const motionOf = (as) => {
  if (typeof as === 'string') return motion[as];
  if (!made.has(as)) made.set(as, motion.create(as));
  return made.get(as);
};

// Fades and lifts content in as it scrolls into view (once).
export function Reveal({ children, delay = 0, y = 18, className, style, as = 'div', ...rest }) {
  const M = motionOf(as);
  return (
    <M className={className} style={style} initial={{ opacity: 0, y }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: '-40px' }} transition={{ duration: 0.5, delay, ease }} {...rest}>
      {children}
    </M>
  );
}

// A container whose direct <Item> children enter one after another.
const container = { hidden: {}, show: { transition: { staggerChildren: 0.05, delayChildren: 0.05 } } };
const child = { hidden: { opacity: 0, y: 14, scale: 0.98 }, show: { opacity: 1, y: 0, scale: 1, transition: { duration: 0.4, ease } } };
export function Stagger({ children, className, style, as = 'div', ...rest }) {
  const M = motionOf(as);
  return <M className={className} style={style} variants={container} initial="hidden" whileInView="show" viewport={{ once: true, margin: '-30px' }} {...rest}>{children}</M>;
}
export function Item({ children, className, style, as = 'div', lift = true, ...rest }) {
  const M = motionOf(as);
  return <M className={className} style={style} variants={child} whileHover={lift ? { y: -4, transition: { duration: 0.2 } } : undefined} whileTap={lift ? { scale: 0.985 } : undefined} {...rest}>{children}</M>;
}

// Counts a number up from 0 the first time it is seen.
export function CountUp({ value, duration = 0.9 }) {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true });
  const mv = useMotionValue(0);
  useEffect(() => {
    if (!inView) return;
    const controls = animate(mv, Number(value) || 0, { duration, ease: 'easeOut', onUpdate: (v) => { if (ref.current) ref.current.textContent = Math.round(v); } });
    return () => controls.stop();
  }, [inView, value]); // eslint-disable-line react-hooks/exhaustive-deps
  return <span ref={ref}>0</span>;
}

// Thin bar under the top bar showing how far down the page you are.
export function ScrollProgress() {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, { stiffness: 200, damping: 30, restDelta: 0.001 });
  const opacity = useTransform(scrollYProgress, [0, 0.02], [0, 1]);
  return <motion.div aria-hidden="true" style={{ scaleX, opacity, transformOrigin: '0 50%', position: 'fixed', top: 0, left: 0, right: 0, height: 3, zIndex: 30, background: 'linear-gradient(90deg, var(--accent), var(--sun))' }} />;
}
