import { useState } from 'react';
import { CERTS } from '../data/certs.js';

/** A certificate card. Hover (or tap / press Enter) flips it to show the certificate ID. */
function Cert({ cert, index }) {
  const [flipped, setFlipped] = useState(false);
  const toggle = () => setFlipped((f) => !f);

  return (
    <div
      className={`cx fx${flipped ? ' fl' : ''}`}
      role="button"
      tabIndex={0}
      aria-pressed={flipped}
      aria-label={`${cert.title}, ${cert.org}, ${cert.date}. Press to flip for the certificate ID.`}
      style={{ '--d': `${index * 0.1}s` }}
      onClick={toggle}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          toggle();
        }
      }}
    >
      <div className="ci">
        <div className="fr">
          <div className="sl">
            <svg viewBox="0 0 48 48" className="seal" aria-hidden="true">
              <circle cx="24" cy="24" r="21" className="sr" />
              <circle cx="24" cy="24" r="15" fill="none" stroke="currentColor" strokeWidth="1.2" />
              <path
                d="M16 24.5l5.5 5.5L32.5 18"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.4"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
            <span className="cdt">{cert.date}</span>
          </div>
          <b className="ctt">{cert.title}</b>
          <div className="mt">{cert.org}</div>
          <div className="cok">
            <span className="led" />
            STATUS: COMPLETED
          </div>
          <div className="chn">hover · tap to flip ⟲</div>
        </div>
        <div className="bk">
          <small>CERTIFICATE ID</small>
          <code>{cert.id}</code>
          {cert.note && <p>{cert.note}</p>}
          <div className="bc" aria-hidden="true">
            {cert.id
              .replace(/-/g, '')
              .slice(0, 44)
              .split('')
              .map((ch, k) => (
                <i
                  key={k}
                  style={{
                    width: `${1 + (parseInt(ch, 16) % 3)}px`,
                    marginRight: `${1 + (parseInt(ch, 16) % 2)}px`,
                  }}
                />
              ))}
          </div>
        </div>
      </div>
    </div>
  );
}

export default function Certs() {
  const providers = new Set(CERTS.map((c) => c.org)).size;
  return (
    <div>
      <p className="ti">{'> show credentials --all'}</p>
      <div className="sum">
        <span>{CERTS.length} COMPLETED</span>
        <span>{providers} PROVIDERS</span>
      </div>
      <div className="gr">
        {CERTS.map((cert, i) => (
          <Cert key={cert.id} cert={cert} index={i} />
        ))}
      </div>
    </div>
  );
}
