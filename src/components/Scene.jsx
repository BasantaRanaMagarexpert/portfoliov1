import { useEffect, useRef, useState } from 'react';
import { NODES } from '../data/nodes.js';
import { cssColor } from '../utils/helpers.js';
import { createScene } from '../three/createScene.js';

/**
 * The interactive 3D network. React owns the floating labels; the three.js code in
 * src/three/createScene.js owns the canvas and moves the labels every frame.
 * If WebGL is unavailable the labels are shown as a plain button list instead.
 */
export default function Scene({ cur, hv, setHv, go, busy, api }) {
  const container = useRef(null);
  const labelRefs = useRef({});
  const hubLabelRef = useRef(null);
  const latest = useRef({});
  const [noWebGL, setNoWebGL] = useState(false);

  // the animation loop reads the latest props through this ref instead of re-subscribing
  latest.current = { cur, hv, busy, go, setHv };

  useEffect(() => {
    let dispose;
    try {
      dispose = createScene({
        container: container.current,
        getState: () => latest.current,
        labelRefs,
        hubLabelRef,
        api,
      });
    } catch (error) {
      setNoWebGL(true);
      return undefined;
    }
    return dispose;
  }, [api]);

  return (
    <div className={`sc${noWebGL ? ' nogl' : ''}`}>
      <div
        ref={container}
        className="cv"
        role="img"
        aria-label="Interactive 3D network topology with a rotating four-dimensional tesseract. Drag to rotate. Use the device buttons to navigate."
      />
      <div className="lbls">
        {!noWebGL && (
          <div ref={hubLabelRef} className="hubl">
            MY PORTFOLIO
          </div>
        )}
        {NODES.map((n) => (
          <button
            key={n.id}
            style={{ '--c': cssColor(n.color) }}
            ref={(el) => {
              labelRefs.current[n.id] = el;
            }}
            className={`lb3${hv === n.id ? ' hv' : ''}${cur === n.id ? ' cur' : ''}`}
            aria-label={`${n.label}: ${n.desc}`}
            onClick={() => go(n.id)}
            onMouseEnter={() => setHv(n.id)}
            onMouseLeave={() => setHv(null)}
            onFocus={() => setHv(n.id)}
            onBlur={() => setHv(null)}
          >
            {n.label}
            <small>{n.desc}</small>
          </button>
        ))}
      </div>
    </div>
  );
}
