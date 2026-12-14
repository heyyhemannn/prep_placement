import Icon from '@/components/Icon';
import { PageHero, Scene } from '@/components/Illustrations';
import { Item, Stagger } from '@/components/Motion';
import { Block } from '@/components/Study';
import { roles } from '@/lib/shared';

export default function Careers() {
  return (
    <div className="page">
      <PageHero eyebrow={<><Icon name="briefcase" size={16} />Careers</>} title="Entry-level roles, decoded" art={<Scene name="progress" size={210} />} tone="blue">
        <p>What each role does day to day, the skills recruiters look for, a portfolio project that proves them and the interview question to prepare.</p>
      </PageHero>
      <Stagger className="topics">
        {roles.map(([name, what, skills, project, interview]) => (
          <Item key={name} className="card" style={{ display: 'grid', gap: 10, alignContent: 'start' }}>
            <div className="row"><h2 style={{ fontSize: '1.15rem' }}>{name}</h2><span className="stat-tile tone-blue" style={{ width: 38, height: 38 }}><Icon name="briefcase" size={18} /></span></div>
            <p className="muted">{what}</p>
            <Block kind="concept" title="Skills to show" icon="target"><p>{skills}</p></Block>
            <Block kind="example" title="Portfolio project" icon="code"><p>{project}</p></Block>
            {interview && <Block kind="formula" title="Interview prep" icon="sparkles"><p style={{ fontFamily: 'inherit', fontWeight: 500 }}>{interview}</p></Block>}
          </Item>
        ))}
      </Stagger>
    </div>
  );
}
