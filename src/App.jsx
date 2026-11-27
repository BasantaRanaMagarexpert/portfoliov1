import { useEffect, useRef, useState } from 'react';
import { SITE } from './config/site.js';
import { NODES } from './data/nodes.js';
import { prefersReducedMotion as RM, rnd } from './utils/helpers.js';
import BootScreen from './components/BootScreen.jsx';
import Scene from './components/Scene.jsx';
import Sidebar from './components/Sidebar.jsx';
import Window from './components/Window.jsx';

export default function App() {
  const [cur, setCur] = useState('home'); // node whose window was opened last
  const [win, setWin] = useState(null); // { id, st: 'n' | 'x' | 'm', out? }
  const [hv, setHv] = useState(null); // hovered node id
  const [busy, setBusy] = useState(null); // { a, id } while a packet travels
  const [toast, setToast] = useState(null);
  const [booting, setBooting] = useState(true);
  const [packets, setPackets] = useState(1024);
  const [latency, setLatency] = useState(12);
  const [uptime, setUptime] = useState(0);
  const [spin, setSpin] = useState([0, 0]);
  const [log, setLog] = useState([`[boot] ${NODES.length} nodes online`]);

  // lets React call into the three.js scene (filled in by createScene)
  const api = useRef({ pk() {}, wave() {}, dim: () => [0, 0] });
  const busyRef = useRef(false);
  const curRef = useRef('home');
  const stage = useRef(null);

  useEffect(() => {
    const timer = setTimeout(() => setBooting(false), RM ? 300 : 2600);
    return () => clearTimeout(timer);
  }, []);

  // simulated network statistics
  useEffect(() => {
    const timer = setInterval(() => {
      setPackets((p) => p + 1 + Math.floor(Math.random() * 9));
      setLatency(Math.round(rnd(8, 24)));
      setUptime((u) => u + 0.5);
      setSpin(api.current.dim());
    }, 500);
    return () => clearInterval(timer);
  }, []);

  const closeWindow = () => {
    setWin((w) => w && { ...w, out: true });
    setTimeout(() => setWin(null), 200);
  };

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape') closeWindow();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  /** Send a packet to a node: animate it along the cable, then open that node's window. */
  const go = (id) => {
    if (busyRef.current) return;
    const from = curRef.current;
    const node = NODES.find((n) => n.id === id);
    const addLog = (message) => setLog((l) => l.slice(-5).concat(message));
    const open = () => {
      curRef.current = id;
      setCur(id);
      setWin({ id, st: 'n' });
    };

    if (from === id) {
      open();
      return;
    }

    busyRef.current = true;
    setBusy({ a: from, id });
    setWin(null);
    const duration = RM ? 200 : 1800;
    const start = performance.now();
    addLog(
      `traceroute ${node.label}: 1 CORE-SW ${rnd(1, 3).toFixed(1)}ms, 2 ${node.label} ${rnd(3, 8).toFixed(1)}ms`,
    );
    setPackets((p) => p + 40);

    const step = (now) => {
      const k = Math.min(1, (now - start) / duration);
      const eased = k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;
      api.current.pk(from, id, eased);
      if (k < 1) {
        requestAnimationFrame(step);
        return;
      }
      api.current.wave(id);
      setToast('PACKET DELIVERED – CONNECTION ESTABLISHED');
      addLog(`[ok] ${node.label} connection established`);
      setTimeout(
        () => {
          setToast(null);
          open();
          busyRef.current = false;
          setBusy(null);
        },
        RM ? 100 : 900,
      );
    };
    requestAnimationFrame(step);
  };

  // soft spotlight that follows the pointer across the stage
  const onStagePointerMove = (e) => {
    const el = stage.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    el.style.setProperty('--gx', `${e.clientX - rect.left}px`);
    el.style.setProperty('--gy', `${e.clientY - rect.top}px`);
  };

  return (
    <div className="os">
      <BootScreen visible={booting} />

      <header className="bar">
        <b>NET-OS</b>
        <span className="mt hide">
          {SITE.name} · {SITE.title}
        </span>
        <span className="sp" />
        {win && win.st === 'm' && (
          <button className="bt" onClick={() => setWin({ ...win, st: 'n' })}>
            ▣ {win.id.toUpperCase()}
          </button>
        )}
      </header>

      <div className="main">
        <Sidebar latency={latency} packets={packets} uptime={uptime} spin={spin} log={log} />

        <main className="stage" ref={stage} onPointerMove={onStagePointerMove}>
          {!win && (
            <div className="hud">
              <div className="hk">● LIVE · 4D NETWORK OPERATIONS</div>
              <h1>
                Hi, I’m <span>{SITE.name}</span>
              </h1>
              <p>{SITE.title}</p>
              <p className="hint">Drag to rotate · hover a device · click to send a packet</p>
            </div>
          )}
          <Scene cur={cur} hv={hv} setHv={setHv} go={go} busy={busy} api={api} />
          {toast && (
            <div className="toast" role="status">
              {toast}
            </div>
          )}
          {win && <Window win={win} setWin={setWin} go={go} onClose={closeWindow} />}
        </main>
      </div>
    </div>
  );
}
