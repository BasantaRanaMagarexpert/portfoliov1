/**
 * The navigation "network devices" shown in the 3D scene.
 * Each node opens one window (see src/windows/index.js).
 *
 *  id      window id
 *  label   text shown on the floating label
 *  device  3D model to use (see src/three/devices.js)
 *  desc    tooltip / accessible description
 *  color   accent colour of the node and its window (hex number)
 */
export const NODES = [
  {
    id: 'home',
    label: 'HOME',
    device: 'router',
    desc: 'Landing page and quick start',
    color: 0xd6b36a,
  },
  {
    id: 'about',
    label: 'ABOUT ME',
    device: 'pc',
    desc: 'Education, journey and goals',
    color: 0x34d399,
  },
  {
    id: 'skills',
    label: 'SKILLS',
    device: 'switch',
    desc: 'Networking and cloud modules',
    color: 0xcfd6e4,
  },
  { id: 'projects', label: 'PROJECTS', device: 'server', desc: 'Labs and builds', color: 0xf0b87a },
  {
    id: 'experience',
    label: 'EXPERIENCE',
    device: 'firewall',
    desc: 'Support and ISP timeline',
    color: 0xe59a8f,
  },
  {
    id: 'certs',
    label: 'CERTIFICATIONS',
    device: 'cloud',
    desc: 'Credentials dashboard',
    color: 0x6ee7a8,
  },
  {
    id: 'reviews',
    label: 'REVIEWS',
    device: 'review',
    desc: 'What others say about me',
    color: 0xc4a9e6,
  },
  {
    id: 'contact',
    label: 'CONTACT',
    device: 'dish',
    desc: 'Open a new connection',
    color: 0x7fd6e8,
  },
];
