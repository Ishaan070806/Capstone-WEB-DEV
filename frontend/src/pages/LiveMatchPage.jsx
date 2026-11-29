import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { io } from 'socket.io-client';
import { API_URL, SOCKET_URL, useAuth } from '../context/AuthContext';

export default function LiveMatchPage() {
  const { id } = useParams();
  const { user, authFetch } = useAuth();
  const [match, setMatch] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [saveMsg, setSaveMsg] = useState('');

  // Controlled form state for Scorer/Admin
  const [scoreA, setScoreA] = useState(0);
  const [scoreB, setScoreB] = useState(0);
  const [detailA, setDetailA] = useState('');
  const [detailB, setDetailB] = useState('');
  const [status, setStatus] = useState('upcoming');
  const [isDraw, setIsDraw] = useState(false);
  const [resultSummary, setResultSummary] = useState('');

  const syncForm = (m) => {
    setScoreA(m.scoreA ?? 0);
    setScoreB(m.scoreB ?? 0);
    setDetailA(m.detailA ?? '');
    setDetailB(m.detailB ?? '');
    setStatus(m.status ?? 'upcoming');
    setIsDraw(Boolean(m.isDraw));
    setResultSummary(m.resultSummary ?? '');
  };

  useEffect(() => {
    const loadMatch = async () => {
      setLoading(true);
      try {
        const res = await fetch(`${API_URL}/matches/${id}`);
        const data = await res.json();
        if (!res.ok) throw new Error(data.message || 'Match not found');
        setMatch(data.data);
        syncForm(data.data);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };
    loadMatch();
  }, [id]);

  useEffect(() => {
    const socket = io(SOCKET_URL);
    socket.emit('joinMatch', id);

    socket.on('scoreUpdated', (updated) => {
      setMatch(updated);
      syncForm(updated);
    });

    return () => {
      socket.emit('leaveMatch', id);
      socket.disconnect();
    };
  }, [id]);

  const canScore = user && (user.role === 'scorer' || user.role === 'admin');

  const handleScoreUpdate = async (e) => {
    e.preventDefault();
    setError('');
    setSaveMsg('');
    try {
      const res = await authFetch(`/matches/${id}/score`, {
        method: 'PATCH',
        body: JSON.stringify({
          scoreA: Number(scoreA),
          scoreB: Number(scoreB),
          detailA,
          detailB,
          status,
          isDraw,
          resultSummary,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Failed to update score');
      setMatch(data.data);
      setSaveMsg('Score updated live for all viewers!');
    } catch (err) {
      setError(err.message);
    }
  };

  if (loading) return <div className="container">Loading match scoreboard...</div>;
  if (!match) return <div className="container"><div className="error-msg">{error || 'Match not found'}</div></div>;

  return (
    <div className="container">
      <div style={{ marginBottom: '1rem' }}>
        <Link to={`/tournaments/${match.tournament?._id}`}>
          &larr; Back to {match.tournament?.name}
        </Link>
      </div>

      <div className="scoreboard-banner" style={{ marginBottom: '1.5rem' }}>
        <div className="team-score-box">
          <Link to={`/teams/${match.teamA?._id}`}>
            <h2>{match.teamA?.name}</h2>
          </Link>
          <div className="score-big">{match.scoreA}</div>
          <p style={{ color: 'var(--muted)' }}>{match.detailA || match.teamA?.shortCode}</p>
        </div>

        <div style={{ minWidth: '140px' }}>
          <span className={`badge badge-${match.status}`}>{match.status}</span>
          <p style={{ color: 'var(--muted)', fontSize: '0.85rem', marginTop: '0.5rem' }}>
            {match.venue}
          </p>
          {match.resultSummary && (
            <p style={{ color: 'var(--primary)', fontWeight: 700, marginTop: '0.5rem' }}>
              {match.resultSummary}
            </p>
          )}
        </div>

        <div className="team-score-box">
          <Link to={`/teams/${match.teamB?._id}`}>
            <h2>{match.teamB?.name}</h2>
          </Link>
          <div className="score-big">{match.scoreB}</div>
          <p style={{ color: 'var(--muted)' }}>{match.detailB || match.teamB?.shortCode}</p>
        </div>
      </div>

      {canScore && (
        <div className="card">
          <h2 style={{ marginBottom: '1rem' }}>Live Scorer Controls</h2>
          {error && <div className="error-msg">{error}</div>}
          {saveMsg && <div className="success-msg">{saveMsg}</div>}
          <form onSubmit={handleScoreUpdate}>
            <div className="grid">
              <div className="form-group">
                <label>{match.teamA?.name} Score</label>
                <input
                  type="number"
                  min={0}
                  value={scoreA}
                  onChange={(e) => setScoreA(e.target.value)}
                  required
                />
              </div>
              <div className="form-group">
                <label>{match.teamA?.name} Detail (e.g. 142/4 in 16.2 ov)</label>
                <input
                  type="text"
                  value={detailA}
                  onChange={(e) => setDetailA(e.target.value)}
                  placeholder="Optional overs / raid / goal details"
                />
              </div>
              <div className="form-group">
                <label>{match.teamB?.name} Score</label>
                <input
                  type="number"
                  min={0}
                  value={scoreB}
                  onChange={(e) => setScoreB(e.target.value)}
                  required
                />
              </div>
              <div className="form-group">
                <label>{match.teamB?.name} Detail</label>
                <input
                  type="text"
                  value={detailB}
                  onChange={(e) => setDetailB(e.target.value)}
                  placeholder="Optional overs / raid / goal details"
                />
              </div>
              <div className="form-group">
                <label>Match Status</label>
                <select value={status} onChange={(e) => setStatus(e.target.value)}>
                  <option value="upcoming">Upcoming</option>
                  <option value="live">Live</option>
                  <option value="completed">Completed</option>
                </select>
              </div>
              <div className="form-group">
                <label>Result Summary</label>
                <input
                  type="text"
                  value={resultSummary}
                  onChange={(e) => setResultSummary(e.target.value)}
                  placeholder="e.g. Hawks won by 14 runs"
                />
              </div>
            </div>
            <div className="form-group" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <input
                type="checkbox"
                id="isDraw"
                style={{ width: 'auto' }}
                checked={isDraw}
                onChange={(e) => setIsDraw(e.target.checked)}
              />
              <label htmlFor="isDraw" style={{ marginBottom: 0 }}>Mark as Draw / Tie</label>
            </div>
            <button type="submit" className="btn">
              Broadcast Live Score Update
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
