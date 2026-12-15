// Topic visuals drawn from small data specs (content/visuals/<module>.json), so every diagram shares one style.
// Types: flow, cycle, layers, compare, tree, cells, formula.
import Icon from '@/components/Icon';

const Arrow = () => <span className="vz-arrow" aria-hidden="true"><Icon name="arrow" size={18} /></span>;

function Flow({ v }) {
  return (
    <ol className="vz-flow">
      {v.steps.map((s, i) => (
        <li key={i}>
          <div className="vz-node"><span className="vz-num">{i + 1}</span><b>{s.label}</b>{s.note && <small>{s.note}</small>}</div>
          {i < v.steps.length - 1 && <Arrow />}
        </li>
      ))}
    </ol>
  );
}

function Cycle({ v }) {
  return (
    <div className="vz-cycle">
      <ol>
        {v.steps.map((s, i) => <li key={i} className="vz-node"><span className="vz-num">{i + 1}</span><b>{s.label}</b>{s.note && <small>{s.note}</small>}</li>)}
      </ol>
      <p className="vz-loop"><Icon name="refresh" size={16} />Back to step 1</p>
    </div>
  );
}

function Layers({ v }) {
  const n = v.layers.length;
  return (
    <ol className="vz-layers">
      {v.layers.map((l, i) => (
        <li key={i} style={{ '--w': 100 - (n > 1 ? (i * 24) / (n - 1) : 0) + '%', '--t': i / Math.max(1, n - 1) }}>
          <b>{l.label}</b>{l.note && <small>{l.note}</small>}
        </li>
      ))}
    </ol>
  );
}

function Compare({ v }) {
  return (
    <div className="vz-compare" style={{ '--cols': v.columns.length }}>
      {v.columns.map((c, i) => (
        <section key={i} className={'vz-col tone-' + i}>
          <h5>{c.title}</h5>
          <ul>{c.points.map((p, k) => <li key={k}>{p}</li>)}</ul>
        </section>
      ))}
    </div>
  );
}

function Tree({ v }) {
  return (
    <div className="vz-tree">
      <div className="vz-root vz-node"><b>{v.root}</b></div>
      <ul>
        {v.children.map((c, i) => (
          <li key={i}>
            <div className="vz-node"><b>{c.label}</b>{c.note && <small>{c.note}</small>}</div>
            {c.children?.length > 0 && <ul className="vz-leaves">{c.children.map((x, k) => <li key={k}>{x}</li>)}</ul>}
          </li>
        ))}
      </ul>
    </div>
  );
}

function Cells({ v }) {
  return (
    <div className="vz-cells-wrap">
      <div className="vz-cells" role="list">
        {v.cells.map((c, i) => {
          const ptrs = (v.pointers || []).filter((p) => p.at === i);
          return (
            <div key={i} className={'vz-cell' + (ptrs.length ? ' on' : '')} role="listitem">
              <span className="vz-ptr">{ptrs.map((p) => p.name).join(', ')}{ptrs.length > 0 && <Icon name="chevron" size={12} />}</span>
              <b>{c.value}</b>
              <small>{c.label ?? i}</small>
            </div>
          );
        })}
      </div>
      {v.note && <p className="vz-note">{v.note}</p>}
    </div>
  );
}

function Formula({ v }) {
  return (
    <div className="vz-formula">
      {v.items.map((f, i) => <div key={i} className="vz-fcard"><code>{f.expr}</code><small>{f.meaning}</small></div>)}
    </div>
  );
}

const KINDS = { flow: Flow, cycle: Cycle, layers: Layers, compare: Compare, tree: Tree, cells: Cells, formula: Formula };
const TYPE_ICON = { flow: 'arrow', cycle: 'refresh', layers: 'layers', compare: 'grid', tree: 'map', cells: 'pad', formula: 'percent' };

export default function Visual({ v }) {
  const Kind = KINDS[v.type];
  if (!Kind) return null;
  return (
    <figure className={'vz vz--' + v.type}>
      <figcaption className="vz-title"><span className="stat-tile tone-accent"><Icon name={TYPE_ICON[v.type]} size={16} /></span><b>{v.title}</b></figcaption>
      <Kind v={v} />
      {v.caption && <p className="vz-caption">{v.caption}</p>}
    </figure>
  );
}
