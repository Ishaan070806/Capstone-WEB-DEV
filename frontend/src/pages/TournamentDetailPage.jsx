import { useState, useEffect, useCallback } from 'react';
import { useParams, Link } from 'react-router-dom';
import { io } from 'socket.io-client';
import { API_URL, SOCKET_URL } from '../context/AuthContext';

export default function TournamentDetailPage() {
  const { id } = useParams();
  const [tournament, setTournament] = useState(null);
  const [teams, setTeams] = useState([]);
  const [matches, setMatches] = useState([]);
  const [pointsTable, setPointsTable] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchPointsTable = useCallback(async () => {
    const res = await fetch(`${API_URL}/tournaments/${id}/points-table`);
    const data = await res.json();
    if (res.ok) setPointsTable(data.data || []);
  }, [id]);

  useEffect(() => {
    const loadAll = async () => {
      setLoading(true);
      try {
        const [tRes, teamRes, mRes, ptRes] = await Promise.all([
          fetch(`${API_URL}/tournaments/${id}`),
          fetch(`${API_URL}/teams?tournamentId=${id}`),
          fetch(`${API_URL}/matches?tournamentId=${id}`),
          fetch(`${API_URL}/tournaments/${id}/points-table`),
        ]);
        const [tData, teamData, mData, ptData] = await Promise.all([
          tRes.json(),
          teamRes.json(),
          mRes.json(),
          ptRes.json(),
        ]);
        if (!tRes.ok) throw new Error(tData.message || 'Tournament not found');
        setTournament(tData.data);
        setTeams(teamData.data || []);
        setMatches(mData.data || []);
        setPointsTable(ptData.data || []);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };
    loadAll();
  }, [id]);

  useEffect(() => {
    const socket = io(SOCKET_URL);
    socket.emit('joinTournament', id);

    socket.on('tournamentMatchUpdated', (updatedMatch) => {
      setMatches((prev) =>
        prev.map((m) => (m._id === updatedMatch._id ? updatedMatch : m))
      );
      if (updatedMatch.status === 'completed') {
        fetchPointsTable();
      }
    });

    return () => {
      socket.emit('leaveTournament', id);
      socket.disconnect();
    };
  }, [id, fetchPointsTable]);

  if (loading) return <div className="container">Loading tournament...</div>;
  if (error) return <div className="container"><div className="error-msg">{error}</div></div>;
  if (!tournament) return null;

  return (
    <div className="container">
      <div className="card">
        <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: '0.5rem' }}>
          <div>
            <span className="badge badge-approved" style={{ marginRight: '0.5rem' }}>{tournament.sport}</span>
            <span className={`badge badge-${tournament.status}`}>{tournament.status}</span>
            <h1 style={{ marginTop: '0.5rem' }}>{tournament.name}</h1>
            <p style={{ color: 'var(--muted)' }}>
              {tournament.location} &bull; {new Date(tournament.startDate).toLocaleDateString()} to{' '}
              {new Date(tournament.endDate).toLocaleDateString()}
            </p>
          </div>
        </div>
      </div>

      <div className="card">
        <h2 style={{ marginBottom: '0.75rem' }}>Points Table (Auto-Generated)</h2>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>#</th>
                <th>Team</th>
                <th>Played</th>
                <th>Won</th>
                <th>Lost</th>
                <th>Drawn</th>
                <th>Points</th>
              </tr>
            </thead>
            <tbody>
              {pointsTable.length === 0 ? (
                <tr>
                  <td colSpan="7" style={{ color: 'var(--muted)' }}>No teams registered yet.</td>
                </tr>
              ) : (
                pointsTable.map((row, idx) => (
                  <tr key={row.teamId}>
                    <td>{idx + 1}</td>
                    <td>
                      <Link to={`/teams/${row.teamId}`}>
                        <strong>{row.teamName}</strong> ({row.shortCode})
                      </Link>
                    </td>
                    <td>{row.played}</td>
                    <td>{row.won}</td>
                    <td>{row.lost}</td>
                    <td>{row.drawn}</td>
                    <td><strong>{row.points}</strong></td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      <div className="card">
        <h2 style={{ marginBottom: '0.75rem' }}>Matches &amp; History</h2>
        {matches.length === 0 ? (
          <p style={{ color: 'var(--muted)' }}>No matches scheduled yet.</p>
        ) : (
          <div className="grid">
            {matches.map((m) => (
              <div key={m._id} className="card" style={{ marginBottom: 0, background: 'var(--bg)' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                  <span className={`badge badge-${m.status}`}>{m.status}</span>
                  <span style={{ color: 'var(--muted)', fontSize: '0.82rem' }}>
                    {new Date(m.scheduledAt).toLocaleString()}
                  </span>
                </div>
                <div style={{ fontWeight: 700, fontSize: '1.05rem', marginBottom: '0.4rem' }}>
                  {m.teamA?.name} ({m.scoreA}) vs {m.teamB?.name} ({m.scoreB})
                </div>
                {m.resultSummary && (
                  <p style={{ color: 'var(--primary)', fontSize: '0.88rem', marginBottom: '0.5rem' }}>
                    {m.resultSummary}
                  </p>
                )}
                <Link to={`/matches/${m._id}`} className="btn btn-secondary">
                  Open Scoreboard
                </Link>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="card">
        <h2 style={{ marginBottom: '0.75rem' }}>Teams ({teams.length})</h2>
        <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
          {teams.map((team) => (
            <Link key={team._id} to={`/teams/${team._id}`} className="btn btn-secondary">
              {team.name} ({team.shortCode})
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}
