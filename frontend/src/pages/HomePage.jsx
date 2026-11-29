import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { API_URL } from '../context/AuthContext';

export default function HomePage() {
  const [tournaments, setTournaments] = useState([]);
  const [liveMatches, setLiveMatches] = useState([]);
  const [sportFilter, setSportFilter] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const loadData = async () => {
      setLoading(true);
      try {
        const query = sportFilter ? `?sport=${sportFilter}` : '';
        const [tRes, mRes] = await Promise.all([
          fetch(`${API_URL}/tournaments${query}`),
          fetch(`${API_URL}/matches?status=live`),
        ]);
        const tData = await tRes.json();
        const mData = await mRes.json();
        if (!tRes.ok) throw new Error(tData.message || 'Failed to fetch tournaments');
        setTournaments(tData.data || []);
        setLiveMatches(mData.data || []);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };
    loadData();
  }, [sportFilter]);

  return (
    <div className="container">
      <div className="card" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <h1>Local Tournament Scoreboard</h1>
          <p style={{ color: 'var(--muted)' }}>
            Follow college and street cricket, kabaddi, and football matches live.
          </p>
        </div>
        <div className="form-group" style={{ marginBottom: 0, minWidth: '180px' }}>
          <select value={sportFilter} onChange={(e) => setSportFilter(e.target.value)}>
            <option value="">All Sports</option>
            <option value="cricket">Cricket</option>
            <option value="kabaddi">Kabaddi</option>
            <option value="football">Football</option>
          </select>
        </div>
      </div>

      {error && <div className="error-msg">{error}</div>}

      {liveMatches.length > 0 && (
        <section style={{ marginBottom: '2rem' }}>
          <h2 style={{ marginBottom: '0.75rem' }}>Live Now</h2>
          <div className="grid">
            {liveMatches.map((m) => (
              <Link key={m._id} to={`/matches/${m._id}`} style={{ textDecoration: 'none', color: 'inherit' }}>
                <div className="card" style={{ borderColor: 'var(--danger)' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                    <span style={{ color: 'var(--muted)', fontSize: '0.85rem' }}>
                      {m.tournament?.name}
                    </span>
                    <span className="badge badge-live">LIVE</span>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 700, fontSize: '1.1rem' }}>
                    <span>{m.teamA?.shortCode} {m.scoreA}</span>
                    <span style={{ color: 'var(--muted)' }}>vs</span>
                    <span>{m.scoreB} {m.teamB?.shortCode}</span>
                  </div>
                  {(m.detailA || m.detailB) && (
                    <p style={{ color: 'var(--muted)', fontSize: '0.82rem', marginTop: '0.4rem' }}>
                      {m.detailA} {m.detailB ? `| ${m.detailB}` : ''}
                    </p>
                  )}
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}

      <section>
        <h2 style={{ marginBottom: '0.75rem' }}>Approved Tournaments</h2>
        {loading ? (
          <p style={{ color: 'var(--muted)' }}>Loading tournaments...</p>
        ) : tournaments.length === 0 ? (
          <div className="card">
            <p style={{ color: 'var(--muted)' }}>No approved tournaments found.</p>
          </div>
        ) : (
          <div className="grid">
            {tournaments.map((t) => (
              <div key={t._id} className="card">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
                  <span className="badge badge-approved">{t.sport}</span>
                  <span className={`badge badge-${t.status}`}>{t.status}</span>
                </div>
                <h3 style={{ marginBottom: '0.35rem' }}>{t.name}</h3>
                <p style={{ color: 'var(--muted)', fontSize: '0.9rem', marginBottom: '0.75rem' }}>
                  {t.location} &bull; {new Date(t.startDate).toLocaleDateString()}
                </p>
                <Link to={`/tournaments/${t._id}`} className="btn">
                  View Matches &amp; Points Table
                </Link>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
