import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import SEO from '../components/SEO.jsx';
import { useAuth } from '../context/AuthContext.jsx';

export default function Auth({ initialMode = 'login' }) {
  const isSignupRoute = initialMode === 'signup';
  const [mode, setMode] = useState(isSignupRoute ? 'signup' : 'login');
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [status, setStatus] = useState({ state: 'idle', message: '' });
  const [errors, setErrors] = useState({});
  const { login, signup } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const isSignup = mode === 'signup';
  const nextPath = location.state?.from || '/packages';

  const set = (k) => (e) => setForm((s) => ({ ...s, [k]: e.target.value }));

  const switchMode = (next) => {
    setMode(next);
    setErrors({});
    setStatus({ state: 'idle', message: '' });
    navigate(next === 'signup' ? '/signup' : '/login', { replace: true, state: location.state });
  };

  async function onSubmit(e) {
    e.preventDefault();
    setStatus({ state: 'sending', message: '' });
    setErrors({});
    try {
      let loggedIn;
      if (isSignup) {
        loggedIn = await signup({ name: form.name, email: form.email, password: form.password });
      } else {
        loggedIn = await login({ email: form.email, password: form.password });
      }
      navigate(loggedIn?.role === 'admin' ? '/admin' : nextPath, { replace: true });
    } catch (err) {
      setErrors(err.errors || {});
      setStatus({ state: 'error', message: err.message });
    }
  }

  return (
    <>
      <SEO
        title={isSignup ? 'Create account' : 'Log in'}
        description="Log in or create a Pure Kerala Journeys account to save your details and manage Kerala tour requests."
      />
      <div className="container section auth-wrap">
        <div className="auth-card">
          <div className="tabs" role="tablist" aria-label="Account access">
            <button
              type="button"
              role="tab"
              aria-selected={!isSignup}
              onClick={() => switchMode('login')}
            >
              Log in
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={isSignup}
              onClick={() => switchMode('signup')}
            >
              Sign up
            </button>
          </div>

          <h1>{isSignup ? 'Create your account' : 'Welcome back'}</h1>
          <p className="meta">
            {isSignup
              ? 'Save your contact details for faster Kerala tour bookings.'
              : 'Log in to access your Pure Kerala Journeys account.'}
          </p>

          <form className="form" onSubmit={onSubmit} noValidate>
            {isSignup && (
              <div className="field">
                <label htmlFor="auth-name">Full name</label>
                <input
                  id="auth-name"
                  name="name"
                  autoComplete="name"
                  required
                  value={form.name}
                  onChange={set('name')}
                  placeholder="Your full name"
                  aria-invalid={!!errors.name}
                />
                {errors.name && <p className="field-error">{errors.name}</p>}
              </div>
            )}

            <div className="field">
              <label htmlFor="auth-email">Email</label>
              <input
                id="auth-email"
                name="email"
                type="email"
                autoComplete="email"
                required
                value={form.email}
                onChange={set('email')}
                placeholder="you@example.com"
                aria-invalid={!!errors.email}
              />
              {errors.email && <p className="field-error">{errors.email}</p>}
            </div>

            <div className="field">
              <label htmlFor="auth-password">Password</label>
              <input
                id="auth-password"
                name="password"
                type="password"
                autoComplete={isSignup ? 'new-password' : 'current-password'}
                required
                minLength={8}
                value={form.password}
                onChange={set('password')}
                placeholder={isSignup ? 'At least 8 characters' : 'Enter your password'}
                aria-invalid={!!errors.password}
              />
              {errors.password && <p className="field-error">{errors.password}</p>}
            </div>

            <button className="btn btn-accent" disabled={status.state === 'sending'}>
              {status.state === 'sending' ? 'Please wait...' : isSignup ? 'Create account' : 'Log in'}
            </button>

            {status.state === 'error' && <p className="form-error" role="alert">{status.message}</p>}
          </form>

          <p className="auth-switch">
            {isSignup ? (
              <>Already have an account? <button type="button" className="link-btn" onClick={() => switchMode('login')}>Log in</button></>
            ) : (
              <>New here? <button type="button" className="link-btn" onClick={() => switchMode('signup')}>Create an account</button></>
            )}
          </p>
          <p className="auth-foot"><Link to="/packages">Browse Kerala tours without an account</Link></p>
        </div>
      </div>
    </>
  );
}
