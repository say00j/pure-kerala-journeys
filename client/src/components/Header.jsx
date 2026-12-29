import { useEffect, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { nav, site } from '../data/siteConfig.js';
import { useAuth } from '../context/AuthContext.jsx';

export default function Header() {
  const [open, setOpen] = useState(false);
  const { pathname } = useLocation();
  const { user, logout } = useAuth();
  useEffect(() => setOpen(false), [pathname]);

  const firstName = user?.name ? user.name.split(' ')[0] : '';

  return (
    <header className={`site-header ${pathname === '/' ? 'on-hero' : ''}`}>
      <div className="utility-bar">
        <div className="container utility-row">
          <div className="utility-links">
            <a href={site.phoneHref} aria-label={`Call ${site.name}`}>{site.phone}</a>
            <a href={site.whatsappHref} target="_blank" rel="noopener noreferrer">WhatsApp</a>
            <span className="utility-hours">{site.hours}</span>
          </div>
          <div className="utility-links">
            <Link to="/packages?featured=true">Popular Tours</Link>
            <Link to="/destinations">8 Destinations</Link>
          </div>
        </div>
      </div>

      <div className="container header-row">
        <Link to="/" className="brand" aria-label={`${site.name} home`}>
          <svg width="32" height="32" viewBox="0 0 32 32" aria-hidden="true">
            <rect width="32" height="32" rx="16" fill="#0c3b2e" stroke="#d49b27" strokeWidth="1.5" />
            <path d="M6.5 22c3-2 6-2 9.5 0s6.5 2 9.5 0" fill="none" stroke="#e7b542" strokeWidth="2.2" strokeLinecap="round" />
            <path d="M16 17.5V9M16 9c-3.6 0-6.2 1.6-7.2 4.2M16 9c3.6 0 6.2 1.6 7.2 4.2M16 9c-2-2.6-4.5-3.2-6-3M16 9c2-2.6 4.5-3.2 6-3" fill="none" stroke="#fbf7ee" strokeWidth="1.7" strokeLinecap="round" />
          </svg>
          <span>{site.name}</span>
        </Link>

        <button className="menu-btn" aria-expanded={open} aria-controls="primary-nav" onClick={() => setOpen((o) => !o)}>
          {open ? 'Close' : 'Menu'}
        </button>

        <nav id="primary-nav" className={`nav ${open ? 'open' : ''}`} aria-label="Primary">
          {nav.map((n) => <NavLink key={n.to} to={n.to}>{n.label}</NavLink>)}
          {user ? (
            <div className="auth-nav">
              {user.role === 'admin' && <NavLink to="/admin">Admin</NavLink>}
              <NavLink to="/messages">My Trips &amp; Chat</NavLink>
              <span className="user-pill" title={user.email}>Hi, {firstName}</span>
              <button type="button" className="btn btn-ghost btn-sm" onClick={logout}>Log out</button>
            </div>
          ) : (
            <div className="auth-nav">
              <NavLink to="/login">Log in</NavLink>
              <Link to="/signup" className="btn btn-accent btn-sm nav-cta">Sign up</Link>
            </div>
          )}
        </nav>
      </div>
    </header>
  );
}
