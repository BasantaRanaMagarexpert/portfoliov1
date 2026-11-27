import { EXPERIENCE } from '../data/experience.js';

export default function Experience() {
  return (
    <div>
      <p className="ti">{'> traceroute career.path'}</p>
      <ol className="hp">
        {EXPERIENCE.map((item, i) => (
          <li key={item.role} style={{ '--d': `${i * 0.12}s` }}>
            <span className="hn">{i + 1}</span>
            <span className="hop">HOP 0{i + 1}</span>
            <b>{item.role}</b>
            <div className="mt">{item.period ? `${item.org} · ${item.period}` : item.org}</div>
          </li>
        ))}
        <li className="dest" style={{ '--d': `${EXPERIENCE.length * 0.12}s` }}>
          <span className="hn">★</span>
          <span className="hop">DESTINATION</span>
          <b>Network Engineer</b>
          <div className="mt">The next hop I am building towards.</div>
        </li>
      </ol>
    </div>
  );
}
