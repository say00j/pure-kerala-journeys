import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import SEO from '../components/SEO.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { api } from '../api/client.js';
import { fmtDate, money } from '../data/siteConfig.js';

export default function Messages() {
  const { user, token, loading: authLoading } = useAuth();
  const [enquiries, setEnquiries] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    if (!token) return;
    setLoading(true);
    setError('');
    try {
      const res = await api.myActivity(token);
      setEnquiries(res.enquiries || []);
      setBookings(res.bookings || []);
    } catch (err) {
      setError(err.message || 'Could not load your messages and bookings.');
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => {
    load();
  }, [load]);

  if (authLoading) {
    return <div className="container section"><p className="meta">Loading your account...</p></div>;
  }

  if (!user) {
    return (
      <>
        <SEO title="My Trips & Chat" description="Track your Kerala bookings and chat replies from Pure Kerala Journeys." />
        <div className="container section auth-wrap">
          <div className="auth-card">
            <h1>My Trips &amp; Chat</h1>
            <p className="meta">Log in to see your booking status (Pending, Accepted, Rejected) and replies to your questions.</p>
            <div className="direct-links">
              <Link to="/login" state={{ from: '/messages' }} className="btn btn-accent">Log in</Link>
              <Link to="/signup" state={{ from: '/messages' }} className="btn btn-ghost">Sign up</Link>
            </div>
          </div>
        </div>
      </>
    );
  }

  const pendingCount = bookings.filter((b) => b.status === 'pending').length;
  const repliedCount = enquiries.filter((e) => e.adminReply).length;

  return (
    <>
      <SEO title="My Trips & Chat" description="Track your Kerala bookings and replies from Pure Kerala Journeys." />
      <div className="page-head">
        <div className="container admin-head">
          <div>
            <h1>My Trips &amp; Chat</h1>
            <p>
              {bookings.length} booking{bookings.length === 1 ? '' : 's'}
              {pendingCount ? ` (${pendingCount} pending)` : ''} · {enquiries.length} quer{enquiries.length === 1 ? 'y' : 'ies'}
              {repliedCount ? ` (${repliedCount} replied)` : ''}
            </p>
          </div>
          <div className="direct-links" style={{ marginTop: 0 }}>
            <button type="button" className="btn btn-ghost btn-sm" onClick={load} disabled={loading}>
              {loading ? 'Refreshing...' : 'Refresh'}
            </button>
            <Link to="/contact" className="btn btn-accent btn-sm">Ask new question</Link>
          </div>
        </div>
      </div>

      <div className="container section">
        {error && <p className="form-error" role="alert" style={{ marginBottom: '1rem' }}>{error}</p>}

        <section style={{ marginBottom: '2.5rem' }}>
          <div className="section-head">
            <h2>My Booking Requests</h2>
            <Link to="/packages" className="link-text">Browse tours</Link>
          </div>

          {bookings.length === 0 ? (
            <div className="admin-panel">
              <p className="meta" style={{ margin: 0 }}>No booking requests yet. Pick a Kerala tour to request a departure date.</p>
            </div>
          ) : (
            <div className="admin-list">
              {bookings.map((b) => (
                <article key={b.id} className="admin-panel">
                  <div className="admin-head">
                    <div>
                      <h3>
                        {b.packageTitle || b.packageSlug}{' '}
                        <span className={`status-badge status-${b.status || 'pending'}`}>
                          {b.status === 'confirmed' ? 'Accepted' : b.status === 'cancelled' ? 'Rejected' : 'Pending'}
                        </span>
                      </h3>
                      <p className="meta" style={{ marginBottom: '.2rem' }}>
                        Ref: <strong>{b.reference}</strong> · Date: <strong>{fmtDate(b.departureDate)}</strong> · {b.travelers} traveller{b.travelers > 1 ? 's' : ''} · {money(b.totalInr)}
                      </p>
                      <p className="meta" style={{ margin: 0 }}>
                        {b.status === 'confirmed'
                          ? 'Your booking request is accepted! Our Kochi team will reach out with final itinerary details.'
                          : b.status === 'cancelled'
                            ? 'This date could not be confirmed. Send us a question to pick another date.'
                            : 'Waiting for admin confirmation on this departure date.'}
                      </p>
                    </div>
                  </div>
                  {b.notes && <p style={{ margin: '.75rem 0 0' }}><strong>Your notes:</strong> {b.notes}</p>}
                  {b.adminNote && (
                    <div className="chat-bubble chat-admin" style={{ marginTop: '.75rem' }}>
                      <small>Pure Kerala Journeys</small>
                      <p>{b.adminNote}</p>
                    </div>
                  )}
                </article>
              ))}
            </div>
          )}
        </section>

        <section>
          <h2>My Questions &amp; Replies</h2>
          {enquiries.length === 0 ? (
            <div className="admin-panel">
              <p className="meta" style={{ margin: 0 }}>You have not sent any questions yet.</p>
            </div>
          ) : (
            <div className="admin-list">
              {enquiries.map((q) => (
                <article key={q.id} className="admin-panel">
                  <div className="admin-head" style={{ marginBottom: '.75rem' }}>
                    <div>
                      <h3>
                        {q.packageSlug ? q.packageSlug.replace(/-/g, ' ') : 'General Kerala query'}{' '}
                        <span className={`status-badge status-${q.status || 'new'}`}>
                          {q.adminReply ? 'Replied' : q.status || 'new'}
                        </span>
                      </h3>
                      <small className="meta">{q.createdAt ? fmtDate(q.createdAt) : ''} · {q.travelers} traveller{q.travelers > 1 ? 's' : ''}</small>
                    </div>
                  </div>

                  <div className="chat-thread">
                    <div className="chat-bubble chat-user">
                      <small>You</small>
                      <p>{q.message}</p>
                    </div>
                    {q.adminReply ? (
                      <div className="chat-bubble chat-admin">
                        <small>Pure Kerala Journeys {q.repliedAt ? `· ${fmtDate(q.repliedAt)}` : ''}</small>
                        <p>{q.adminReply}</p>
                      </div>
                    ) : (
                      <p className="meta" style={{ margin: 0 }}>Waiting for a reply from our Kochi team...</p>
                    )}
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>
      </div>
    </>
  );
}
