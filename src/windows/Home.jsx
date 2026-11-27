import { SITE } from '../config/site.js';
import { NODES } from '../data/nodes.js';
import { SKILLS } from '../data/skills.js';
import { CERTS } from '../data/certs.js';
import { cssColor } from '../utils/helpers.js';
import useType from '../hooks/useType.js';
import useCount from '../hooks/useCount.js';
import Kw from '../components/Kw.jsx';

const BIO = [
  [
    '01 · WHO I AM',
    <>
      Hi, I’m {SITE.name}, an IT student from Nepal, passionate about technology, innovation, and
      the ever-evolving digital world. I’m a tech enthusiast with a growing interest in{' '}
      <Kw>Computer Networking</Kw>, <Kw>Network Administration</Kw> and <Kw>programming</Kw> too.
    </>,
  ],
  [
    '02 · WHAT I DO',
    <>
      I’m continuously expanding my knowledge and developing practical skills in <Kw>networking</Kw>
      , <Kw>troubleshooting</Kw>, and <Kw>IT infrastructure</Kw>. I enjoy exploring new
      technologies, solving technical challenges, and turning curiosity into practical experience.
    </>,
  ],
  [
    '03 · WHERE I’M HEADED',
    <>
      My goal is to build a successful career in the IT industry, specialize in <Kw>networking</Kw>,
      and contribute to creating reliable, secure, and efficient digital solutions.
    </>,
  ],
];

export default function Home({ go }) {
  const typed = useType(
    `$ whoami\n${SITE.name}\n$ cat role.txt\n${SITE.title}\n$ ping -c1 career-goal\nreply from NETWORK-ENGINEER: en route`,
    16,
  );
  const certCount = useCount(CERTS.length);
  const skillCount = useCount(SKILLS.length);
  const nodeCount = useCount(NODES.length);
  const initials = SITE.name
    .split(' ')
    .map((word) => word[0])
    .join('')
    .slice(0, 3);
  const lines = typed.split('\n');

  return (
    <div className="hm">
      <div>
        <div className="term">
          <div className="th">
            <i />
            <i />
            <i />
            <span style={{ marginLeft: 6 }}>session — net-os</span>
          </div>
          <div className="tx" aria-label={`${SITE.name}, ${SITE.title}`}>
            {lines.map((line, i) => (
              <div key={i} className={line[0] === '$' ? 'pr' : ''}>
                {line}
                {i === lines.length - 1 && <span className="caret" />}
              </div>
            ))}
          </div>
        </div>
      </div>

      <aside className="idc fx">
        <div className="idh">
          <div className="av">{initials}</div>
          <div>
            <b className="idn">{SITE.name}</b>
            <div className="mt" style={{ fontSize: 12 }}>
              {SITE.title}
            </div>
          </div>
        </div>
        <div className="sts">
          {[
            [certCount, 'CERTS'],
            [skillCount, 'SKILLS'],
            [nodeCount, 'NODES'],
          ].map(([value, label]) => (
            <div key={label} className="stt">
              <b>{value}</b>
              <small>{label}</small>
            </div>
          ))}
        </div>
        <div className="idf">
          <span className="led" />
          NEPAL · ONLINE
        </div>
      </aside>

      <section className="full bio" aria-label="About me">
        <div className="bg">
          {BIO.map(([label, text], i) => (
            <article key={label} className="bd fx" style={{ '--d': `${0.15 + i * 0.12}s` }}>
              <small>{label}</small>
              <p>{text}</p>
            </article>
          ))}
        </div>
        <div className="tag">
          <span>
            Always learning, always exploring, and building towards the future of technology.
          </span>
        </div>
      </section>

      <div className="full">
        <p
          className="mt"
          style={{ margin: '0 0 2px', font: '11px ui-monospace,monospace', letterSpacing: '.14em' }}
        >
          QUICK CONNECT — SEND A PACKET
        </p>
        <div className="qc">
          {NODES.slice(1).map((n, i) => (
            <button
              key={n.id}
              className="qb"
              style={{ '--c': cssColor(n.color), '--d': `${0.3 + i * 0.07}s` }}
              onClick={() => go(n.id)}
            >
              <small>{`0${i + 1} › ${n.device.toUpperCase()}`}</small>
              {n.label}
              <i aria-hidden="true">→</i>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
