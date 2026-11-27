import { Fragment, useState } from 'react';
import { EDUCATION } from '../data/education.js';
import Kw from '../components/Kw.jsx';

const LEARNING_STEPS = ['Learning', 'Practicing', 'Experimenting', 'Improving'];

/* The four expandable "layers". `title` is the row label, `heading` is shown inside when different. */
const LAYERS = [
  {
    title: 'Education',
    emoji: '🎓',
    heading: 'My Education',
    body: (
      <div className="eg">
        {EDUCATION.map(({ level, school, text, current }) => (
          <div key={level} className={`es fx${current ? ' now' : ''}`}>
            {current && <span className="nw">NOW</span>}
            <small>{level}</small>
            <b>{school}</b>
            <p>{text}</p>
          </div>
        ))}
      </div>
    ),
  },
  {
    title: 'Why Networking?',
    emoji: '🌐',
    heading: 'Why Networking?',
    body: (
      <div>
        <p>
          I chose networking because I am fascinated by how the <Kw>digital world</Kw> connects and
          communicates. From small local networks to the global internet, I find it exciting to
          understand how computers, servers, and devices communicate with each other.
        </p>
        <p>
          Networking allows me to combine technical knowledge, logical thinking, and problem-solving
          skills. I enjoy learning about <Kw>network infrastructure</Kw>, <Kw>routing</Kw>,{' '}
          <Kw>switching</Kw>, and how data travels across networks.
        </p>
        <p>
          For me, networking is not just about connecting devices; it’s about building the
          foundation of our connected world.
        </p>
        <blockquote className="pq">
          My passion is to understand, build, secure, and maintain the networks that keep the world
          connected.
        </blockquote>
      </div>
    ),
  },
  {
    title: 'My Learning Journey',
    emoji: '🚀',
    heading: 'My Learning Journey',
    body: (
      <div>
        <p>
          My journey into technology started with <Kw>Python Programming</Kw>. While exploring
          programming and understanding how software works, I gradually developed an interest in how
          computers communicate and connect.
        </p>
        <p>
          That curiosity introduced me to the world of <Kw>Computer Networking</Kw>.
        </p>
        <p>
          I started learning networking fundamentals, including IP addressing, network devices,
          protocols, and basic network configurations.
        </p>
        <p>
          To gain practical experience, I began exploring <Kw>Cisco Packet Tracer</Kw>, where I
          practice designing network topologies, connecting devices, configuring routers and
          switches, and understanding how networks operate.
        </p>
        <p>
          I believe learning is a continuous process, and every new concept brings me one step
          closer to my career goals.
        </p>
        <div className="lp">
          {LEARNING_STEPS.map((step, k) => (
            <Fragment key={step}>
              <span className="st" style={{ '--k': k }}>
                {step}
              </span>
              {k < LEARNING_STEPS.length - 1 && <i aria-hidden="true">→</i>}
            </Fragment>
          ))}
        </div>
      </div>
    ),
  },
  {
    title: 'Career Goals',
    emoji: '🎯',
    heading: 'My Career Goals',
    body: (
      <div>
        <p>
          <b className="lead2">
            My ultimate goal is to become one of the best networking professionals in Nepal.
          </b>
        </p>
        <p>
          I aspire to develop strong expertise in <Kw>Network Engineering</Kw>,{' '}
          <Kw>Network Administration</Kw>, and <Kw>Network Operations</Kw> while gaining real-world
          experience with modern networking technologies.
        </p>
        <p>
          I aim to master routing, switching, network troubleshooting, infrastructure management,
          and network security.
        </p>
        <p>
          I also plan to continuously improve my technical skills through hands-on projects,
          professional certifications, and practical industry experience.
        </p>
        <p>
          I don’t just want to learn networking; I want to become someone who can make a meaningful
          contribution to Nepal’s networking and IT infrastructure.
        </p>
        <div className="tag">
          <span>Dream Big. Build Strong Networks. Become the Best.</span>
        </div>
      </div>
    ),
  },
];

export default function About() {
  const [open, setOpen] = useState([true, false, false, false]);
  const allOpen = open.every(Boolean);
  const toggle = (i) => setOpen((o) => o.map((value, j) => (j === i ? !value : value)));

  return (
    <div>
      <div className="abh">
        <p className="ti">{'> encapsulate --journey'}</p>
        <button className="bt" onClick={() => setOpen(open.map(() => !allOpen))}>
          {allOpen ? 'Collapse all' : 'Expand all'}
        </button>
      </div>
      <div className="stk">
        {LAYERS.map((layer, i) => (
          <article
            key={layer.title}
            className={`ly${open[i] ? ' on' : ''}`}
            style={{ '--d': `${i * 0.15}s` }}
          >
            <span className="nd" />
            <span className="no">L{i + 1}</span>
            <button
              className="lyh"
              aria-expanded={open[i]}
              aria-controls={`ly${i}`}
              onClick={() => toggle(i)}
            >
              <span>
                <small className="mt">LAYER 0{i + 1}</small>
                <b>
                  {layer.title} <span aria-hidden="true">{layer.emoji}</span>
                </b>
              </span>
              <i className="chv" aria-hidden="true" />
            </button>
            <div className="lyb" id={`ly${i}`}>
              <div>
                <div className="lyc">
                  {layer.heading !== layer.title && <h4>{layer.heading}</h4>}
                  {layer.body}
                </div>
              </div>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
