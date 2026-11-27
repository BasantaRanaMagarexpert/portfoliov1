import { useEffect, useRef } from 'react';
import { NODES } from '../data/nodes.js';
import { cssColor } from '../utils/helpers.js';
import { tiltMove, tiltOut } from '../utils/tilt.js';
import { WINDOWS } from '../windows/index.js';

function ControlIcon({ d }) {
  return (
    <svg
      viewBox="0 0 12 12"
      width="12"
      height="12"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.4"
      strokeLinecap="round"
      aria-hidden="true"
    >
      <path d={d} />
    </svg>
  );
}

/**
 * A window that opens over the 3D scene.
 * win.st is the state: 'n' normal, 'x' maximised, 'm' minimised. win.out plays the close animation.
 */
export default function Window({ win, setWin, go, onClose }) {
  const node = NODES.find((n) => n.id === win.id);
  const Content = WINDOWS[win.id];
  const ref = useRef(null);

  useEffect(() => {
    if (ref.current) ref.current.focus();
  }, [win.id]);

  const toggleMax = () => setWin({ ...win, st: win.st === 'x' ? 'n' : 'x' });
  const maximised = win.st === 'x';

  return (
    <section
      ref={ref}
      tabIndex={-1}
      role="dialog"
      aria-label={node.label}
      style={{ '--c': cssColor(node.color) }}
      className={`win${maximised ? ' max' : ''}${win.st === 'm' ? ' min' : ''}${win.out ? ' out' : ''}`}
    >
      <div className="tb" onDoubleClick={toggleMax}>
        <span className="tt">{`~/portfolio/${node.id}.app`}</span>
        <div className="wc">
          <button
            title="Minimize"
            aria-label="Minimize window"
            onClick={() => setWin({ ...win, st: 'm' })}
          >
            <ControlIcon d="M2 6h8" />
          </button>
          <button
            title={maximised ? 'Restore' : 'Zoom'}
            aria-label={maximised ? 'Restore window' : 'Maximize window'}
            onClick={toggleMax}
          >
            <ControlIcon d={maximised ? 'M4 2.5h5.5V8M2.5 4H8v5.5H2.5z' : 'M2.5 2.5h7v7h-7z'} />
          </button>
          <button className="cl" title="Close" aria-label="Close window" onClick={onClose}>
            <ControlIcon d="M2.5 2.5l7 7M9.5 2.5l-7 7" />
          </button>
        </div>
      </div>
      <div className="wb" onPointerMove={tiltMove} onPointerOut={tiltOut}>
        <Content go={go} />
      </div>
    </section>
  );
}
