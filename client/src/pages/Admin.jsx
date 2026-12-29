import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import SEO from '../components/SEO.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { api } from '../api/client.js';
import destinations from '../data/destinations.json';
import { KERALA_REGIONS, fmtDate, money } from '../data/siteConfig.js';

const emptyPkg = {
  slug: '',
  title: '',
  destinationSlug: destinations[0].slug,
  region: destinations[0].region,
  priceInr: 19500,
  durationDays: 4,
  groupSize: 'Up to 12 guests',
  difficulty: 'Easy',
  summary: '',
  description: '',
  highlightsText: '',
  datesText: '',
  featured: false,
  isPublished: true,
};

export default function Admin() {
  const { user, token, loading: authLoading, logout } = useAuth();
  const isAdmin = user?.role === 'admin' && !!token;
  const [tab, setTab] = useState('packages');
  const [packages, setPackages] = useState([]);
  const [enquiries, setEnquiries] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [admins, setAdmins] = useState([]);
  const [adminForm, setAdminForm] = useState({ name: '', email: '', password: '' });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  // Package editor
  const [editingSlug, setEditingSlug] = useState(null);
  const [pkgForm, setPkgForm] = useState(emptyPkg);
  const [pkgImages, setPkgImages] = useState([]);
  const [newImgUrl, setNewImgUrl] = useState('');
  const [newImgAlt, setNewImgAlt] = useState('');
  const [showPkgForm, setShowPkgForm] = useState(false);

  // Reply drafts for enquiries
  const [replies, setReplies] = useState({});

  const flash = (msg) => {
    setNotice(msg);
    setTimeout(() => setNotice(''), 3500);
  };

  async function loadAll(tk) {
    setLoading(true);
    setError('');
    try {
      const [p, e, b, a] = await Promise.all([
        api.adminListPackages(tk),
        api.adminListEnquiries(tk),
        api.adminListBookings(tk),
        api.adminListAdmins(tk),
      ]);
      setPackages(p || []);
      setEnquiries(e || []);
      setBookings(b || []);
      setAdmins(a || []);
    } catch (err) {
      setError(err.message || 'Could not load admin data.');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    if (isAdmin) loadAll(token);
  }, [isAdmin, token]); // eslint-disable-line

  const handleLogout = () => {
    logout();
    setPackages([]);
    setEnquiries([]);
    setBookings([]);
  };

  const startAddPkg = () => {
    setEditingSlug(null);
    setPkgForm(emptyPkg);
    setPkgImages([destinations[0].image]);
    setNewImgUrl('');
    setNewImgAlt('');
    setShowPkgForm(true);
  };

  const startEditPkg = (p) => {
    setEditingSlug(p.slug);
    const dest = destinations.find((d) => d.slug === p.destinationSlug) || destinations[0];
    const initialImages = [];
    if (p.heroImage?.url) initialImages.push(p.heroImage);
    (p.gallery || []).forEach((g) => {
      if (g?.url && !initialImages.some((x) => x.url === g.url)) initialImages.push(g);
    });
    setPkgImages(initialImages.length ? initialImages : [dest.image]);
    setNewImgUrl('');
    setNewImgAlt('');
    setPkgForm({
      slug: p.slug,
      title: p.title || '',
      destinationSlug: p.destinationSlug || destinations[0].slug,
      region: p.region || destinations[0].region,
      priceInr: p.priceInr || 0,
      durationDays: p.durationDays || 1,
      groupSize: p.groupSize || 'Up to 12 guests',
      difficulty: p.difficulty || 'Easy',
      summary: p.summary || '',
      description: p.description || '',
      highlightsText: (p.highlights || []).join('\n'),
      datesText: (p.departureDates || []).map((d) => String(d).slice(0, 10)).join(', '),
      featured: !!p.featured,
      isPublished: p.isPublished !== false,
    });
    setShowPkgForm(true);
  };

  const addImage = () => {
    const url = newImgUrl.trim();
    if (!url) return;
    const alt = newImgAlt.trim() || `${pkgForm.title || 'Kerala tour'} photo`;
    setPkgImages((list) => [...list, { url, alt }]);
    setNewImgUrl('');
    setNewImgAlt('');
  };

  const removeImage = (idx) => {
    setPkgImages((list) => list.filter((_, i) => i !== idx));
  };

  const makeCoverImage = (idx) => {
    setPkgImages((list) => {
      const chosen = list[idx];
      if (!chosen) return list;
      return [chosen, ...list.filter((_, i) => i !== idx)];
    });
  };

  const savePackage = async (e) => {
    e.preventDefault();
    setError('');
    const dest = destinations.find((d) => d.slug === pkgForm.destinationSlug) || destinations[0];
    const days = Math.max(1, Number(pkgForm.durationDays) || 1);
    const finalImages = pkgImages.length ? pkgImages : [dest.image];
    const payload = {
      slug: pkgForm.slug.trim().toLowerCase(),
      title: pkgForm.title.trim(),
      destinationSlug: dest.slug,
      destinationName: dest.name,
      country: dest.country,
      region: pkgForm.region || dest.region,
      priceInr: Number(pkgForm.priceInr),
      durationDays: days,
      durationNights: Math.max(0, days - 1),
      groupSize: pkgForm.groupSize.trim(),
      difficulty: pkgForm.difficulty,
      summary: pkgForm.summary.trim(),
      description: pkgForm.description.trim() || pkgForm.summary.trim(),
      highlights: pkgForm.highlightsText.split('\n').map((s) => s.trim()).filter(Boolean),
      departureDates: pkgForm.datesText.split(',').map((s) => s.trim()).filter(Boolean),
      featured: pkgForm.featured,
      isPublished: pkgForm.isPublished,
      heroImage: finalImages[0],
      gallery: finalImages,
    };

    try {
      if (editingSlug) {
        await api.adminUpdatePackage(editingSlug, payload, token);
        flash(`Updated "${payload.title}"`);
      } else {
        await api.adminCreatePackage(payload, token);
        flash(`Added "${payload.title}"`);
      }
      setShowPkgForm(false);
      await loadAll(token);
    } catch (err) {
      setError(err.message);
    }
  };

  const deletePackage = async (slug, title) => {
    if (!window.confirm(`Delete "${title}"?`)) return;
    try {
      await api.adminDeletePackage(slug, token);
      flash(`Deleted "${title}"`);
      await loadAll(token);
    } catch (err) {
      setError(err.message);
    }
  };

  const replyEnquiry = async (enq, status) => {
    const adminReply = replies[enq.id] ?? enq.adminReply ?? '';
    try {
      await api.adminUpdateEnquiry(enq.id, { status, adminReply }, token);
      flash(`Query updated (${status})`);
      await loadAll(token);
    } catch (err) {
      setError(err.message);
    }
  };

  const createAdmin = async (e) => {
    e.preventDefault();
    setError('');
    try {
      await api.adminCreateAdmin(adminForm, token);
      flash(`Added admin account "${adminForm.email}"`);
      setAdminForm({ name: '', email: '', password: '' });
      await loadAll(token);
    } catch (err) {
      setError(err.message);
    }
  };

  const deleteAdmin = async (email) => {
    if (!window.confirm(`Delete admin account "${email}"?`)) return;
    setError('');
    try {
      await api.adminDeleteAdmin(email, token);
      flash(`Deleted admin account "${email}"`);
      await loadAll(token);
    } catch (err) {
      setError(err.message);
    }
  };

  const updateBooking = async (booking, status) => {
    try {
      await api.adminUpdateBooking(booking.id, { status }, token);
      flash(`Booking ${booking.reference} marked ${status === 'confirmed' ? 'accepted' : 'rejected'}`);
      await loadAll(token);
    } catch (err) {
      setError(err.message);
    }
  };

  if (authLoading) {
    return <div className="container section"><p className="meta">Checking access...</p></div>;
  }

  if (!isAdmin) {
    return (
      <>
        <SEO title="Admin Access" description="Admin dashboard for Pure Kerala Journeys." />
        <div className="container section auth-wrap">
          <div className="auth-card">
            <h1>Admin access required</h1>
            <p className="meta">
              {user
                ? 'Your current account does not have admin access. Log in with the admin account to continue.'
                : 'Log in with the admin account to manage Kerala packages, queries and bookings.'}
            </p>
            <div className="direct-links">
              <Link to="/login" state={{ from: '/admin' }} className="btn btn-accent">Log in</Link>
              <Link to="/" className="btn btn-ghost">Back home</Link>
            </div>
          </div>
        </div>
      </>
    );
  }

  return (
    <>
      <SEO title="Admin Dashboard" description="Manage Kerala tour packages, customer queries and booking requests." />
      <div className="page-head">
        <div className="container admin-head">
          <div>
            <h1>Admin dashboard</h1>
            <p>{packages.length} packages · {enquiries.length} queries · {bookings.length} bookings</p>
          </div>
          <div className="direct-links" style={{ marginTop: 0 }}>
            <button type="button" className="btn btn-ghost btn-sm" onClick={() => loadAll(token)} disabled={loading}>Refresh</button>
            <button type="button" className="btn btn-palm btn-sm" onClick={handleLogout}>Sign out</button>
          </div>
        </div>
      </div>

      <div className="container section">
        {notice && <p className="fallback-note" role="status">{notice}</p>}
        {error && <p className="form-error" role="alert" style={{ marginBottom: '1rem' }}>{error}</p>}

        <div className="chip-row" role="tablist" aria-label="Admin sections">
          <button type="button" role="tab" className={`pill ${tab === 'packages' ? 'active' : ''}`} aria-selected={tab === 'packages'} onClick={() => setTab('packages')}>
            Packages ({packages.length})
          </button>
          <button type="button" role="tab" className={`pill ${tab === 'enquiries' ? 'active' : ''}`} aria-selected={tab === 'enquiries'} onClick={() => setTab('enquiries')}>
            Queries ({enquiries.length})
          </button>
          <button type="button" role="tab" className={`pill ${tab === 'bookings' ? 'active' : ''}`} aria-selected={tab === 'bookings'} onClick={() => setTab('bookings')}>
            Bookings ({bookings.length})
          </button>
          <button type="button" role="tab" className={`pill ${tab === 'admins' ? 'active' : ''}`} aria-selected={tab === 'admins'} onClick={() => setTab('admins')}>
            Admins ({admins.length})
          </button>
        </div>

        {tab === 'packages' && (
          <div>
            <div className="section-head">
              <h2>Tour packages</h2>
              <button type="button" className="btn btn-accent btn-sm" onClick={startAddPkg}>Add package</button>
            </div>

            {showPkgForm && (
              <form className="admin-panel form" onSubmit={savePackage}>
                <h3>{editingSlug ? `Edit package: ${editingSlug}` : 'Add new Kerala package'}</h3>
                <div className="two-col">
                  <div className="field">
                    <label htmlFor="pk-title">Title</label>
                    <input id="pk-title" required value={pkgForm.title} onChange={(e) => setPkgForm({ ...pkgForm, title: e.target.value })} />
                  </div>
                  <div className="field">
                    <label htmlFor="pk-slug">URL slug</label>
                    <input id="pk-slug" required disabled={!!editingSlug} value={pkgForm.slug} onChange={(e) => setPkgForm({ ...pkgForm, slug: e.target.value })} placeholder="munnar-weekend-escape" />
                  </div>
                  <div className="field">
                    <label htmlFor="pk-dest">Destination</label>
                    <select id="pk-dest" value={pkgForm.destinationSlug} onChange={(e) => setPkgForm({ ...pkgForm, destinationSlug: e.target.value })}>
                      {destinations.map((d) => <option key={d.slug} value={d.slug}>{d.name}</option>)}
                    </select>
                  </div>
                  <div className="field">
                    <label htmlFor="pk-region">Region</label>
                    <select id="pk-region" value={pkgForm.region} onChange={(e) => setPkgForm({ ...pkgForm, region: e.target.value })}>
                      {KERALA_REGIONS.map((r) => <option key={r} value={r}>{r}</option>)}
                    </select>
                  </div>
                  <div className="field">
                    <label htmlFor="pk-price">Price (INR per person)</label>
                    <input id="pk-price" type="number" min="1" required value={pkgForm.priceInr} onChange={(e) => setPkgForm({ ...pkgForm, priceInr: e.target.value })} />
                  </div>
                  <div className="field">
                    <label htmlFor="pk-days">Duration (days)</label>
                    <input id="pk-days" type="number" min="1" max="60" required value={pkgForm.durationDays} onChange={(e) => setPkgForm({ ...pkgForm, durationDays: e.target.value })} />
                  </div>
                  <div className="field">
                    <label htmlFor="pk-group">Group size</label>
                    <input id="pk-group" value={pkgForm.groupSize} onChange={(e) => setPkgForm({ ...pkgForm, groupSize: e.target.value })} />
                  </div>
                  <div className="field">
                    <label htmlFor="pk-diff">Difficulty</label>
                    <select id="pk-diff" value={pkgForm.difficulty} onChange={(e) => setPkgForm({ ...pkgForm, difficulty: e.target.value })}>
                      <option value="Easy">Easy</option>
                      <option value="Moderate">Moderate</option>
                      <option value="Challenging">Challenging</option>
                    </select>
                  </div>
                </div>
                <div className="field">
                  <label htmlFor="pk-summary">Short summary</label>
                  <input id="pk-summary" required value={pkgForm.summary} onChange={(e) => setPkgForm({ ...pkgForm, summary: e.target.value })} />
                </div>
                <div className="field">
                  <label htmlFor="pk-desc">Full description</label>
                  <textarea id="pk-desc" rows={3} value={pkgForm.description} onChange={(e) => setPkgForm({ ...pkgForm, description: e.target.value })} />
                </div>
                <div className="field">
                  <label htmlFor="pk-hl">Highlights (one per line)</label>
                  <textarea id="pk-hl" rows={3} value={pkgForm.highlightsText} onChange={(e) => setPkgForm({ ...pkgForm, highlightsText: e.target.value })} />
                </div>
                <div className="field">
                  <label htmlFor="pk-dates">Departure dates (comma-separated YYYY-MM-DD)</label>
                  <input id="pk-dates" value={pkgForm.datesText} onChange={(e) => setPkgForm({ ...pkgForm, datesText: e.target.value })} placeholder="2027-01-15, 2027-02-05" />
                </div>

                <div className="admin-images">
                  <h4>Package images ({pkgImages.length})</h4>
                  <p className="meta" style={{ marginBottom: '.75rem' }}>The first image is used as the cover photo.</p>
                  <div className="admin-img-grid">
                    {pkgImages.map((img, i) => (
                      <div key={`${img.url}-${i}`} className="admin-img-card">
                        <img src={img.url} alt={img.alt || ''} />
                        {i === 0 && <span className="admin-img-cover">Cover</span>}
                        <div className="admin-img-actions">
                          {i !== 0 && (
                            <button type="button" className="btn btn-ghost btn-sm" onClick={() => makeCoverImage(i)}>Set cover</button>
                          )}
                          <button type="button" className="pill pill-clear" onClick={() => removeImage(i)}>Delete</button>
                        </div>
                      </div>
                    ))}
                  </div>
                  <div className="admin-img-add">
                    <input
                      type="text"
                      value={newImgUrl}
                      onChange={(e) => setNewImgUrl(e.target.value)}
                      placeholder="Image URL (e.g. https://... or /images/destinations/munnar.jpg)"
                      aria-label="New image URL"
                    />
                    <input
                      type="text"
                      value={newImgAlt}
                      onChange={(e) => setNewImgAlt(e.target.value)}
                      placeholder="Short description (optional)"
                      aria-label="New image description"
                    />
                    <button type="button" className="btn btn-palm btn-sm" onClick={addImage}>Add image</button>
                  </div>
                </div>
                <div className="direct-links" style={{ marginTop: 0 }}>
                  <label className="check-label"><input type="checkbox" checked={pkgForm.featured} onChange={(e) => setPkgForm({ ...pkgForm, featured: e.target.checked })} /> Featured</label>
                  <label className="check-label"><input type="checkbox" checked={pkgForm.isPublished} onChange={(e) => setPkgForm({ ...pkgForm, isPublished: e.target.checked })} /> Published</label>
                </div>
                <div className="direct-links">
                  <button type="submit" className="btn btn-accent btn-sm">{editingSlug ? 'Save changes' : 'Create package'}</button>
                  <button type="button" className="btn btn-ghost btn-sm" onClick={() => setShowPkgForm(false)}>Cancel</button>
                </div>
              </form>
            )}

            <div className="admin-list">
              {packages.map((p) => (
                <article key={p.slug} className="admin-item">
                  <div>
                    <h3>{p.title}</h3>
                    <p className="meta">
                      {p.destinationName} · {p.durationDays} days · {money(p.priceInr)} · {p.isPublished !== false ? 'Published' : 'Draft'}
                      {p.featured ? ' · Featured' : ''}
                    </p>
                  </div>
                  <div className="direct-links" style={{ marginTop: 0 }}>
                    <button type="button" className="btn btn-ghost btn-sm" onClick={() => startEditPkg(p)}>Edit</button>
                    <button type="button" className="pill pill-clear" onClick={() => deletePackage(p.slug, p.title)}>Delete</button>
                  </div>
                </article>
              ))}
            </div>
          </div>
        )}

        {tab === 'enquiries' && (
          <div className="admin-list">
            {enquiries.length === 0 ? <p className="meta">No queries yet.</p> : enquiries.map((q) => (
              <article key={q.id} className="admin-panel">
                <div className="admin-head">
                  <div>
                    <h3>{q.customer?.name || 'Guest'} <span className={`status-badge status-${q.status || 'new'}`}>{q.status || 'new'}</span></h3>
                    <p className="meta">{q.customer?.email}{q.customer?.phone ? ` · ${q.customer.phone}` : ''} · {q.travelers} traveller{q.travelers > 1 ? 's' : ''}{q.packageSlug ? ` · ${q.packageSlug}` : ''}</p>
                  </div>
                  <small className="meta">{q.createdAt ? fmtDate(q.createdAt) : ''}</small>
                </div>
                <p>{q.message}</p>
                <div className="field">
                  <label htmlFor={`reply-${q.id}`}>Response note</label>
                  <textarea
                    id={`reply-${q.id}`}
                    rows={2}
                    placeholder="Write your reply to this customer..."
                    value={replies[q.id] ?? q.adminReply ?? ''}
                    onChange={(e) => setReplies((r) => ({ ...r, [q.id]: e.target.value }))}
                  />
                </div>
                <div className="direct-links">
                  <button type="button" className="btn btn-accent btn-sm" onClick={() => replyEnquiry(q, 'contacted')}>Save reply &amp; mark contacted</button>
                  <button type="button" className="btn btn-ghost btn-sm" onClick={() => replyEnquiry(q, 'closed')}>Close query</button>
                </div>
              </article>
            ))}
          </div>
        )}

        {tab === 'bookings' && (
          <div className="admin-list">
            {bookings.length === 0 ? <p className="meta">No booking requests yet.</p> : bookings.map((b) => (
              <article key={b.id} className="admin-panel">
                <div className="admin-head">
                  <div>
                    <h3>{b.packageTitle || b.packageSlug} <span className={`status-badge status-${b.status || 'pending'}`}>{b.status === 'confirmed' ? 'Accepted' : b.status === 'cancelled' ? 'Rejected' : 'Pending'}</span></h3>
                    <p className="meta">
                      Ref: <strong>{b.reference}</strong> · Date: <strong>{fmtDate(b.departureDate)}</strong> · {b.travelers} traveller{b.travelers > 1 ? 's' : ''} · {money(b.totalInr)}
                    </p>
                    <p className="meta">{b.customer?.name} · {b.customer?.email}{b.customer?.phone ? ` · ${b.customer.phone}` : ''}</p>
                  </div>
                  <div className="direct-links" style={{ marginTop: 0 }}>
                    <button type="button" className="btn btn-palm btn-sm" disabled={b.status === 'confirmed'} onClick={() => updateBooking(b, 'confirmed')}>Accept</button>
                    <button type="button" className="pill pill-clear" disabled={b.status === 'cancelled'} onClick={() => updateBooking(b, 'cancelled')}>Reject</button>
                  </div>
                </div>
                {b.notes && <p style={{ marginBottom: 0 }}><strong>Notes:</strong> {b.notes}</p>}
              </article>
            ))}
          </div>
        )}

        {tab === 'admins' && (
          <div>
            <form className="admin-panel form" onSubmit={createAdmin} style={{ marginBottom: '1.25rem' }}>
              <h3>Create new admin account</h3>
              <div className="two-col">
                <div className="field">
                  <label htmlFor="adm-name">Name</label>
                  <input id="adm-name" required value={adminForm.name} onChange={(e) => setAdminForm({ ...adminForm, name: e.target.value })} placeholder="Admin full name" />
                </div>
                <div className="field">
                  <label htmlFor="adm-email">Email</label>
                  <input id="adm-email" type="email" required value={adminForm.email} onChange={(e) => setAdminForm({ ...adminForm, email: e.target.value })} placeholder="newadmin@example.com" />
                </div>
                <div className="field">
                  <label htmlFor="adm-pass">Password</label>
                  <input id="adm-pass" type="password" required minLength={8} value={adminForm.password} onChange={(e) => setAdminForm({ ...adminForm, password: e.target.value })} placeholder="At least 8 characters" />
                </div>
              </div>
              <div>
                <button type="submit" className="btn btn-accent btn-sm">Add admin account</button>
              </div>
            </form>

            <div className="admin-list">
              {admins.map((a) => {
                const isSelf = a.email === user?.email;
                return (
                  <article key={a.email} className="admin-item">
                    <div>
                      <h3>{a.name} {isSelf && <span className="status-badge status-confirmed">You</span>}</h3>
                      <p className="meta">{a.email}{a.createdAt ? ` · Added ${fmtDate(a.createdAt)}` : ''}</p>
                    </div>
                    <button
                      type="button"
                      className="pill pill-clear"
                      disabled={isSelf || admins.length <= 1}
                      title={isSelf ? 'Cannot delete your own logged-in account' : 'Delete admin account'}
                      onClick={() => deleteAdmin(a.email)}
                    >
                      Delete
                    </button>
                  </article>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </>
  );
}
