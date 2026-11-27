import { useState } from 'react';
import { SITE } from '../config/site.js';
import { prefersReducedMotion as RM, sleep } from '../utils/helpers.js';

const HANDSHAKE = ['SYN', 'SYN-ACK', 'ACK'];

/** One contact link card. Shows "not set" when `href` is empty. */
function ContactLink({ icon, label, value, href, prefix = '' }) {
  if (!href) {
    return (
      <div className="ln off">
        <span className="ico">{icon}</span>
        <span className="lt">
          <b>{label}</b>
          <small>not set</small>
        </span>
      </div>
    );
  }
  const external = /^https?:/.test(href);
  return (
    <a
      className="ln"
      href={prefix + href}
      {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
    >
      <span className="ico">{icon}</span>
      <span className="lt">
        <b>{label}</b>
        <small>{value}</small>
      </span>
      <em aria-hidden="true">↗</em>
    </a>
  );
}

export default function Contact() {
  // p: idle | conn | ok | warn | err    k: handshake step while connecting    t: message text
  const [state, setState] = useState({ p: 'idle' });

  const submit = async (event) => {
    event.preventDefault();
    const form = event.target;
    const data = new FormData(form);
    const name = (data.get('n') || '').trim();
    const mail = (data.get('e') || '').trim();
    const message = (data.get('m') || '').trim();

    if (!name || !/^\S+@\S+\.\S+$/.test(mail) || !message) {
      return setState({
        p: 'err',
        t: 'Connection refused: fill in every field with a valid email address.',
      });
    }
    if (!SITE.endpoint && !SITE.email) {
      return setState({
        p: 'err',
        t: 'Not configured: set email or endpoint in src/config/site.js so messages have somewhere to go.',
      });
    }

    setState({ p: 'conn', k: 0 });
    const send = SITE.endpoint
      ? fetch(SITE.endpoint, {
          method: 'POST',
          headers: { Accept: 'application/json' },
          body: data,
        })
          .then((r) => (r.ok ? 'ok' : 'err'))
          .catch(() => 'err')
      : Promise.resolve('mail');

    for (let k = 1; k <= 3; k++) {
      await sleep(RM ? 50 : 450);
      setState({ p: 'conn', k });
    }

    const result = await send;
    if (result === 'ok') {
      form.reset();
      setState({ p: 'ok', t: 'Message delivered. Connection closed cleanly.' });
    } else if (result === 'mail') {
      setState({
        p: 'warn',
        t: 'Draft handed to your mail client. Nothing is sent until you press Send there.',
      });
      window.location.href =
        `mailto:${SITE.email}?subject=` +
        encodeURIComponent(`Portfolio message from ${name}`) +
        '&body=' +
        encodeURIComponent(`${message}\n\n— ${name} (${mail})`);
    } else {
      setState({
        p: 'err',
        t: 'Delivery failed: the server did not accept the message. Please try again or use email.',
      });
    }
    return undefined;
  };

  const handshakeDone = (i) =>
    (state.p === 'conn' && state.k > i) || ['ok', 'warn'].includes(state.p);

  return (
    <div className="ctg">
      <div>
        <p className="ti">{'> open new connection'}</p>
        <div className="rd" aria-hidden="true">
          <i style={{ left: '26%', top: '32%' }} />
          <i style={{ left: '66%', top: '24%', '--t': '.9s' }} />
          <i style={{ left: '60%', top: '68%', '--t': '1.7s' }} />
          <i style={{ left: '30%', top: '66%', '--t': '2.1s' }} />
          <em />
        </div>
        <div className="lks">
          <ContactLink
            icon="@"
            label="Email"
            value={SITE.email}
            href={SITE.email}
            prefix="mailto:"
          />
          <ContactLink
            icon="TEL"
            label="Phone"
            value={SITE.phone}
            href={SITE.phone}
            prefix="tel:+977"
          />
          <ContactLink icon="in" label="LinkedIn" value="Open profile" href={SITE.linkedin} />
          <ContactLink icon="</>" label="GitHub" value="Open profile" href={SITE.github} />
        </div>
      </div>

      <form className="f" onSubmit={submit} noValidate>
        <p className="ti">{'> compose packet'}</p>
        <label>
          Name
          <input name="n" autoComplete="name" required />
        </label>
        <label>
          Email
          <input name="e" type="email" autoComplete="email" required />
        </label>
        <label>
          Message
          <textarea name="m" rows={4} required />
        </label>
        <div className="hs" aria-hidden="true">
          {HANDSHAKE.map((step, i) => (
            <span key={step} className={handshakeDone(i) ? 'on' : ''}>
              {step}
            </span>
          ))}
        </div>
        <div>
          <button className="bt go" type="submit" disabled={state.p === 'conn'}>
            {state.p === 'conn' ? 'Connecting…' : 'Connect & send'}
          </button>
        </div>
        {state.t && (
          <div className={`msg ${state.p}`} role="status">
            {state.t}
          </div>
        )}
      </form>
    </div>
  );
}
