import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { API_URL } from '../context/AuthContext';

export default function TeamPage() {
  const { id } = useParams();
  const [team, setTeam] = useState(null);
  const [matches, setMatches] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const loadTeam = async () => {
      setLoading(true);
      try {
        const res = await fetch(`${API_URL}/teams/${id}`);
        const data = await res.json();
        if (!res.ok) throw new Error(data.message || 'Team not found');
        setTeam(data.data.team);
        setMatches(data.data.matches || []);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };
    loadTeam();
  }, [id]);

  if (loading) return <div className="container">Loading team...</div>;
  if (error) return <div className="container"><div className="error-msg">{error}</div></div>;
  if (!team) return null;

  return (
    <div className="container">
      <div className="card">
        <Link to={`/tournaments/${team.tournament?._id}`}>
          &larr; Back to {team.tournament?.name}
        </Link>
        <h1 style={{ marginTop: '0.5rem' }}>
          {team.name} ({team.shortCode})
        </h1>
        <p style={{ color: 'var(--muted)' }}>
          Captain: {team.captainName || 'Not specified'} &bull; Sport: {team.tournament?.sport}
        </p>
      </div>

      <div className="card">
        <h2 style={{ marginBottom: '0.75rem' }}>Team Match History</h2>
        {matches.length === 0 ? (
          <p style={{ color: 'var(--muted)' }}>No matches played or scheduled yet.</p>
        ) : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Date</th>
                  <th>Matchup</th>
                  <th>Score</th>
                  <th>Status</th>
                  <th>Result</th>
                </tr>
              </thead>
              <tbody>
                {matches.map((m) => (
                  <tr key={m._id}>
                    <td>{new Date(m.scheduledAt).toLocaleDateString()}</td>
                    <td>
                      <Link to={`/matches/${m._id}`}>
                        {m.teamA?.shortCode} vs {m.teamB?.shortCode}
                      </Link>
                    </td>
                    <td>
                      {m.scoreA} - {m.scoreB}
                    </td>
                    <td>
                      <span className={`badge badge-${m.status}`}>{m.status}</span>
                    </td>
                    <td>{m.resultSummary || (m.winner ? `${m.winner.shortCode} won` : '—')}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
