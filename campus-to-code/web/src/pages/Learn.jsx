import Link from '@/components/Link';
import Icon from '@/components/Icon';
import { CourseArt, Mascot, PageHero, Scene } from '@/components/Illustrations';
import { Item, Stagger } from '@/components/Motion';
import { useProgress } from '@/lib/store';
import { groups, roadItems, subjectItems, subjects, tracks } from '@/lib/directory';
import { modules } from '@/lib/content';
import { moduleMastery } from '@/lib/review';

export const SubjectArt = ({ art, size = 150 }) => (['quant', 'logic', 'english', 'technical'].includes(art) ? <CourseArt course={art} size={size} /> : <Scene name={art} size={size} />);

export default function Learn() {
  const { state, ready } = useProgress();
  if (!ready) return <div className="page" aria-busy="true" />;
  const pct = (items) => (items.length ? items.filter((x) => state.studied[x.key]).length / items.length : 0);
  const all = [...subjects.flatMap(subjectItems), ...Object.keys(tracks).flatMap(roadItems)];
  const total = all.filter((x) => state.studied[x.key]).length;
  return (
    <div className="page">
      <PageHero eyebrow={<><Icon name="library" size={16} />Learn</>} title="The complete placement directory" art={<Mascot mood="wave" size={150} />}>
        <p>Every subject in one place: explanations, worked examples, formulas, common mistakes, code, practice questions and videos. {all.length} lessons, {total} studied so far.</p>
        <div className="bar good" style={{ maxWidth: 420 }}><span style={{ width: (total / all.length) * 100 + '%' }} /></div>
      </PageHero>

      <section className="dir-section" aria-labelledby="g-syllabus">
        <h2 id="g-syllabus"><span className="stat-tile tone-gold" style={{ width: 36, height: 36 }}><Icon name="layers" size={18} /></span>Placement syllabus</h2>
        <p className="muted" style={{ marginBottom: 12 }}>Each topic: simple explanation, deep dive, diagram, worked examples, interview questions, pitfalls, practice and flashcards, then reviews after 1, 3, 7 and 21 days.</p>
        <Stagger className="dir-grid">
          {modules.map((m) => {
            const done = m.topics.filter((t) => state.topicReviews?.[m.id + ':' + t.id]?.stage).length;
            const mastery = moduleMastery(state, m);
            return (
              <Item key={m.id} as={Link} href={'/m/' + m.id} className="card dir-card">
                <div className="row"><span className="stat-tile tone-accent" style={{ width: 40, height: 40 }}><Icon name={m.icon} size={20} /></span><span className="count">{done}/{m.topics.length} topics</span></div>
                <h3>{m.title}</h3>
                <p className="muted">{m.summary}</p>
                <div className="row"><div className="bar" style={{ flex: 1 }}><span style={{ width: mastery + '%' }} /></div><span className="count">{mastery}%</span></div>
              </Item>
            );
          })}
        </Stagger>
      </section>

      {groups.map(([g, title, tone]) => (
        <section key={g} className="dir-section" aria-labelledby={'g-' + g}>
          <h2 id={'g-' + g}><span className={'stat-tile tone-' + (tone === 'accent' ? 'accent' : tone)} style={{ width: 36, height: 36 }}><Icon name={g === 'cs' ? 'code' : g === 'tech' ? 'brain' : 'percent'} size={18} /></span>{title}</h2>
          <Stagger className="dir-grid">
            {subjects.filter((s) => s.group === g).map((s) => {
              const items = subjectItems(s);
              const p = pct(items);
              return (
                <Item key={s.key}>
                  <Link className="dir-card" href={'/learn/' + s.key}>
                    <div className="art"><SubjectArt art={s.art} /></div>
                    <div className="row"><h3>{s.title}</h3>{p === 1 && <span className="pill good">Complete</span>}</div>
                    <p>{s.blurb}</p>
                    <div className="bar good"><span style={{ width: p * 100 + '%' }} /></div>
                    <span className="count">{items.filter((x) => state.studied[x.key]).length} / {items.length} lessons</span>
                  </Link>
                </Item>
              );
            })}
          </Stagger>
        </section>
      ))}

      <section className="dir-section" aria-labelledby="g-road">
        <h2 id="g-road"><span className="stat-tile tone-gold" style={{ width: 36, height: 36 }}><Icon name="map" size={18} /></span>Career roadmaps</h2>
        <Stagger className="dir-grid">
          {Object.entries(tracks).map(([k, [name, desc]]) => {
            const items = roadItems(k);
            const p = pct(items);
            return (
              <Item key={k}>
                <Link className="dir-card" href={'/roadmap/' + k}>
                  <div className="art"><Scene name="plan" size={170} /></div>
                  <h3>{name}</h3>
                  <p>{desc}</p>
                  <div className="bar gold"><span style={{ width: p * 100 + '%' }} /></div>
                  <span className="count">{items.filter((x) => state.studied[x.key]).length} / {items.length} lessons</span>
                </Link>
              </Item>
            );
          })}
          <Item>
            <Link className="dir-card" href="/careers">
              <div className="art"><Scene name="progress" size={170} /></div>
              <h3>Roles & what they need</h3>
              <p>What each entry-level role does, the skills to show, a portfolio project and the interview question to prepare.</p>
            </Link>
          </Item>
        </Stagger>
      </section>
    </div>
  );
}
