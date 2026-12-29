import { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { api } from '../api/client.js';
import { useAuth } from '../context/AuthContext.jsx';
import CustomSelect from './CustomSelect.jsx';
import { fmtDate, money } from '../data/siteConfig.js';

const empty = { name: '', email: '', phone: '', travelers: 2, message: '', departureDate: '', notes: '', website: '' };

/**
 * mode="enquiry": sends a question to the team (optionally about a package).
 * mode="booking": requests a seat on a departure. Nothing is charged; the team confirms by email or phone.
 * Both modes require the user to be logged in.
 */
export default function EnquiryForm({
  mode = 'enquiry',
  packageSlug,
  packageTitle,
  priceInr,
  departures = [],
  selectedDate = '',
  idPrefix = 'f',
}) {
  const { user, token } = useAuth();
  const location = useLocation();
  const [v, setV] = useState({
    ...empty,
    name: user?.name || '',
    email: user?.email || '',
    departureDate: selectedDate || (departures[0] ? departures[0].toISOString().slice(0, 10) : ''),
    message: packageTitle ? `I'm interested in ${packageTitle}. ` : '',
  });
  const [status, setStatus] = useState({ state: 'idle' });
  const [errors, setErrors] = useState({});
  const isBooking = mode === 'booking';
  const set = (k) => (e) => setV((s) => ({ ...s, [k]: e.target.value }));
  const id = (k) => `${idPrefix}-${k}`;

  useEffect(() => {
    if (selectedDate) {
      setV((s) => ({ ...s, departureDate: selectedDate }));
    }
  }, [selectedDate]);

  useEffect(() => {
    if (user) {
      setV((s) => ({
        ...s,
        name: s.name || user.name || '',
        email: s.email || user.email || '',
      }));
    }
  }, [user]);

  if (!user) {
    return (
      <div className="auth-gate">
        <h3>{isBooking ? 'Log in to request a seat' : 'Log in to ask a question'}</h3>
        <p className="meta">
          {isBooking
            ? 'Create a free account or log in so we can track your Kerala booking request.'
            : 'Create a free account or log in so our Kochi team can reply to your question.'}
        </p>
        <div className="direct-links">
          <Link to="/login" state={{ from: location.pathname }} className="btn btn-accent btn-sm">
            Log in
          </Link>
          <Link to="/signup" state={{ from: location.pathname }} className="btn btn-ghost btn-sm">
            Sign up
          </Link>
        </div>
      </div>
    );
  }

  const changeTravelers = (delta) => {
    const max = isBooking ? 20 : 30;
    setV((s) => ({ ...s, travelers: Math.min(max, Math.max(1, Number(s.travelers || 1) + delta)) }));
  };

  async function onSubmit(e) {
    e.preventDefault();
    setStatus({ state: 'sending' });
    setErrors({});
    try {
      const base = { name: v.name, email: v.email, phone: v.phone, travelers: Number(v.travelers), website: v.website };
      const res = isBooking
        ? await api.createBooking({ ...base, packageSlug, departureDate: v.departureDate, notes: v.notes }, token)
        : await api.sendEnquiry({ ...base, packageSlug: packageSlug || '', message: v.message }, token);
      setStatus({ state: 'done', res });
      setV({ ...empty, name: user.name || '', email: user.email || '' });
    } catch (err) {
      setErrors(err.errors || {});
      setStatus({ state: 'error', message: err.message });
    }
  }

  if (status.state === 'done') {
    const r = status.res;
    return (
      <div className="form-success" role="status">
        <h3>{isBooking ? 'Seat request received' : 'Message sent'}</h3>
        {isBooking ? (
          <>
            <p>
              Reference: <strong>{r.reference}</strong>. {r.travelers} traveller{r.travelers > 1 ? 's' : ''} on{' '}
              {fmtDate(r.departureDate)}, total {money(r.totalInr)}. Nothing has been charged yet.
            </p>
            <ol className="next-steps">
              <li>We check room and houseboat availability for your date.</li>
              <li>Our Kochi coordinator contacts you within one working day.</li>
              <li>You confirm hotels and pay a deposit only when ready.</li>
            </ol>
          </>
        ) : (
          <p>{r.message || 'Thanks. Our team will reply within one working day.'}</p>
        )}
        <button type="button" className="btn btn-ghost btn-sm" onClick={() => setStatus({ state: 'idle' })}>
          Send another request
        </button>
      </div>
    );
  }

  const count = Math.max(1, Number(v.travelers) || 1);

  const field = (k, label, props = {}, el = 'input') => {
    const Tag = el;
    return (
      <div className="field">
        <label htmlFor={id(k)}>{label}</label>
        <Tag id={id(k)} name={k} value={v[k]} onChange={set(k)} aria-invalid={!!errors[k]} aria-describedby={errors[k] ? `${id(k)}-err` : undefined} {...props} />
        {errors[k] && <p className="field-error" id={`${id(k)}-err`}>{errors[k]}</p>}
      </div>
    );
  };

  return (
    <form onSubmit={onSubmit} noValidate className="form">
      {isBooking && (
        <div className="field">
          <label htmlFor={id('departureDate')}>Departure date</label>
          <CustomSelect
            id={id('departureDate')}
            value={v.departureDate}
            onChange={(val) => setV((s) => ({ ...s, departureDate: val }))}
            aria-invalid={!!errors.departureDate}
            options={[
              ['', 'Choose a date'],
              ...departures.map((d) => [
                d.toISOString().slice(0, 10),
                fmtDate(d, { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' }),
              ]),
            ]}
          />
          {errors.departureDate && <p className="field-error">{errors.departureDate}</p>}
        </div>
      )}

      <div className="field">
        <label htmlFor={id('travelers')}>Travellers</label>
        <div className="stepper">
          <button type="button" className="stepper-btn" aria-label="Remove one traveller" onClick={() => changeTravelers(-1)}>
            -
          </button>
          <input
            id={id('travelers')}
            name="travelers"
            type="number"
            min={1}
            max={isBooking ? 20 : 30}
            inputMode="numeric"
            value={v.travelers}
            onChange={set('travelers')}
            aria-invalid={!!errors.travelers}
          />
          <button type="button" className="stepper-btn" aria-label="Add one traveller" onClick={() => changeTravelers(1)}>
            +
          </button>
        </div>
        {errors.travelers && <p className="field-error">{errors.travelers}</p>}
      </div>

      {isBooking && priceInr && (
        <div className="price-breakdown" aria-live="polite">
          <div>
            <span>{money(priceInr)} x {count} traveller{count > 1 ? 's' : ''}</span>
            <strong>{money(priceInr * count)}</strong>
          </div>
          <small>Estimate only. Pay nothing now.</small>
        </div>
      )}

      {field('name', 'Full name', { autoComplete: 'name', required: true, placeholder: 'Your name' })}
      {field('email', 'Email', { type: 'email', autoComplete: 'email', required: true, placeholder: 'you@example.com' })}
      {field('phone', 'Phone or WhatsApp (optional)', { type: 'tel', autoComplete: 'tel', placeholder: '+91 ...' })}

      {isBooking
        ? field('notes', 'Room preference or requests (optional)', { rows: 2, maxLength: 1000, placeholder: 'Honeymoon setup, vegetarian meals, extra night...' }, 'textarea')
        : field('message', 'How can we help?', { rows: 4, maxLength: 2000, required: true }, 'textarea')}

      <div className="hp" aria-hidden="true">
        <label htmlFor={id('website')}>Leave this empty</label>
        <input id={id('website')} tabIndex={-1} autoComplete="off" value={v.website} onChange={set('website')} />
      </div>

      <button className="btn btn-accent" disabled={status.state === 'sending'}>
        {status.state === 'sending' ? 'Sending...' : isBooking ? 'Request this date (no payment now)' : 'Send enquiry'}
      </button>

      {isBooking && (
        <p className="trust-note">Free date change or cancellation up to 15 days before departure. We confirm by phone or email within one working day.</p>
      )}
      {status.state === 'error' && <p className="form-error" role="alert">{status.message}</p>}
    </form>
  );
}
