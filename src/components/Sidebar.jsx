import { formatClock } from '../utils/helpers.js';

function Row({ label, value, led }) {
  return (
    <div className="r">
      <span>{label}</span>
      <span>
        {led && <span className="led" />}
        {value}
      </span>
    </div>
  );
}

/** Simulated network monitor shown beside the 3D scene. All numbers are decorative. */
export default function Sidebar({ latency, packets, uptime, spin, log }) {
  return (
    <aside className="side" aria-label="Network monitor">
      <Row label="Network Status" value="ONLINE" led />
      <Row label="Connection" value="ESTABLISHED" led />
      <Row label="Latency" value={`${latency} ms (sim)`} />
      <Row label="Packets Tx" value={packets.toLocaleString()} />
      <Row label="Server" value="RUNNING" led />
      <div className="mt" style={{ marginTop: 10 }}>
        4D readout
      </div>
      <Row label="X·Y·Z spin" value={`${Math.round(spin[0])}°`} />
      <Row label="W-axis" value={`${Math.round(spin[1])}°`} />
      <Row label="T+ uptime" value={formatClock(uptime)} />
      <div className="mt" style={{ marginTop: 10 }}>
        Traffic (simulated)
      </div>
      <div className="eq" aria-hidden="true">
        {Array.from({ length: 16 }, (_, i) => (
          <i key={i} style={{ animationDelay: `${-i * 0.17}s` }} />
        ))}
      </div>
      <div className="lg" aria-live="polite">
        {log.map((line, i) => (
          <div key={i + line}>{line}</div>
        ))}
      </div>
    </aside>
  );
}
