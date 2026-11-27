import { NODES } from '../data/nodes.js';

const LINES = [
  'Initializing kernel…',
  `Linking ${NODES.length} network nodes…`,
  'SYN → SYN-ACK → ACK',
  'Connection ESTABLISHED',
];

/** Full-screen boot animation that fades out when `visible` becomes false. */
export default function BootScreen({ visible }) {
  return (
    <div className={`boot${visible ? '' : ' off'}`} aria-hidden={!visible}>
      <div>
        <b>NET-OS</b>
        {LINES.map((line, i) => (
          <div key={line} className="bl" style={{ '--d': `${i * 0.5}s` }}>
            {`> ${line}`}
          </div>
        ))}
        <div className="pb">
          <i />
        </div>
      </div>
    </div>
  );
}
