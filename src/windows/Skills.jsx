import { useState } from 'react';
import { CATEGORY_NAMES, SKILLS, SKILL_FILTERS } from '../data/skills.js';
import SkillIcon from '../components/SkillIcon.jsx';

export default function Skills() {
  const [filter, setFilter] = useState('ALL');
  const [hot, setHot] = useState(-1);
  const all = SKILLS.map((skill, index) => ({ ...skill, index }));
  const visible = all.filter((s) => filter === 'ALL' || s.category === filter);

  return (
    <div>
      <div className="pp" aria-hidden="true">
        {all.map((s) => (
          <i
            key={s.index}
            style={{ '--j': `${s.index * 0.23}s` }}
            className={`${hot === s.index ? 'hot' : ''}${filter !== 'ALL' && s.category !== filter ? ' dim' : ''}`}
          />
        ))}
      </div>

      <div className="tabs" role="group" aria-label="Filter skills">
        {SKILL_FILTERS.map(([key, label]) => (
          <button
            key={key}
            className="bt"
            aria-pressed={filter === key}
            onClick={() => setFilter(key)}
          >
            {`${label} · ${key === 'ALL' ? all.length : all.filter((s) => s.category === key).length}`}
          </button>
        ))}
      </div>

      <div className="gr" key={filter}>
        {visible.map((s, j) => (
          <div
            key={s.index}
            className="sk fx"
            style={{ '--d': `${j * 0.05}s` }}
            onMouseEnter={() => setHot(s.index)}
            onMouseLeave={() => setHot(-1)}
          >
            <span className="scan" />
            <SkillIcon category={s.category} />
            <b>{s.name}</b>
            <small>{`PORT ${String(s.index + 1).padStart(2, '0')} · ${CATEGORY_NAMES[s.category]}`}</small>
            <div className="sg" aria-hidden="true">
              {[0, 1, 2, 3, 4].map((k) => (
                <i key={k} style={{ '--k': k }} />
              ))}
            </div>
          </div>
        ))}
      </div>

      <p className="mt">
        Animated signals only show an active link. No proficiency levels are claimed.
      </p>
    </div>
  );
}
