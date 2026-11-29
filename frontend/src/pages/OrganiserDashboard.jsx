import { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function OrganiserDashboard() {
  const { authFetch } = useAuth();
  const [myTournaments, setMyTournaments] = useState([]);
  const [selectedTournament, setSelectedTournament] = useState('');
  const [teams, setTeams] = useState([]);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  // Controlled form states
  const [tName, setTName] = useState('');
  const [sport, setSport] = useState('cricket');
  const [location, setLocation] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');

  const [teamName, setTeamName] = useState('');
  const [shortCode, setShortCode] = useState('');
  const [captainName, setCaptainName] = useState('');

  const [teamAId, setTeamAId] = useState('');
  const [teamBId, setTeamBId] = useState('');
  const [scheduledAt, setScheduledAt] = useState('');
  const [venue, setVenue] = useState('');

  const loadTournaments = useCallback(async () => {
    const res = await authFetch('/tournaments/my');
    const data = await res.json();
    if (res.ok) {
      setMyTournaments(data.data || []);
      if (data.data?.length > 0 && !selectedTournament) {
        setSelectedTournament(data.data[0]._id);
      }
    }
  }, [authFetch, selectedTournament]);

  const loadTeams = useCallback(async (tId) => {
    if (!tId) return;
    const res = await authFetch(`/teams?tournamentId=${tId}`);
    const data = await res.json();
    if (res.ok) setTeams(data.data || []);
  }, [authFetch]);

  useEffect(() => {
    loadTournaments();
  }, [loadTournaments]);

  useEffect(() => {
    loadTeams(selectedTournament);
  }, [selectedTournament, loadTeams]);

  const handleCreateTournament = async (e) => {
    e.preventDefault();
    setError('');
    setMessage('');
    try {
      const res = await authFetch('/tournaments', {
        method: 'POST',
        body: JSON.stringify({ name: tName, sport, location, startDate, endDate }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Failed to create tournament');
      setMessage(`Tournament "${data.data.name}" created (status: ${data.data.status}).`);
      setTName('');
      setLocation('');
      loadTournaments();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleCreateTeam = async (e) => {
    e.preventDefault();
    setError('');
    setMessage('');
    try {
      const res = await authFetch('/teams', {
        method: 'POST',
        body: JSON.stringify({
          name: teamName,
          shortCode,
          captainName,
          tournamentId: selectedTournament,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Failed to create team');
      setMessage(`Team "${data.data.name}" added.`);
      setTeamName('');
      setShortCode('');
      setCaptainName('');
      loadTeams(selectedTournament);
    } catch (err) {
      setError(err.message);
    }
  };

  const handleCreateMatch = async (e) => {
    e.preventDefault();
    setError('');
    setMessage('');
    try {
      const res = await authFetch('/matches', {
        method: 'POST',
        body: JSON.stringify({
          tournamentId: selectedTournament,
          teamAId,
          teamBId,
          scheduledAt,
          venue,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Failed to schedule match');
      setMessage('Match scheduled successfully!');
      setVenue('');
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div className="container">
      <h1 style={{ marginBottom: '1rem' }}>Organiser Dashboard</h1>
      {error && <div className="error-msg">{error}</div>}
      {message && <div className="success-msg">{message}</div>}

      <div className="card">
        <h2 style={{ marginBottom: '0.75rem' }}>1. Create Tournament</h2>
        <form onSubmit={handleCreateTournament}>
          <div className="grid">
            <div className="form-group">
              <label>Tournament Name</label>
              <input value={tName} onChange={(e) => setTName(e.target.value)} required placeholder="Campus Premier League" />
            </div>
            <div className="form-group">
              <label>Sport</label>
              <select value={sport} onChange={(e) => setSport(e.target.value)}>
                <option value="cricket">Cricket</option>
                <option value="kabaddi">Kabaddi</option>
                <option value="football">Football</option>
              </select>
            </div>
            <div className="form-group">
              <label>Location / Ground</label>
              <input value={location} onChange={(e) => setLocation(e.target.value)} required placeholder="Main College Ground" />
            </div>
            <div className="form-group">
              <label>Start Date</label>
              <input type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)} required />
            </div>
            <div className="form-group">
              <label>End Date</label>
              <input type="date" value={endDate} onChange={(e) => setEndDate(e.target.value)} required />
            </div>
          </div>
          <button type="submit" className="btn">Create Tournament</button>
        </form>
      </div>

      <div className="card">
        <div className="form-group">
          <label>Select Your Tournament to Manage Teams &amp; Matches</label>
          <select value={selectedTournament} onChange={(e) => setSelectedTournament(e.target.value)}>
            <option value="">-- Choose a tournament --</option>
            {myTournaments.map((t) => (
              <option key={t._id} value={t._id}>
                {t.name} ({t.sport} - {t.status})
              </option>
            ))}
          </select>
        </div>
        {selectedTournament && (
          <Link to={`/tournaments/${selectedTournament}`} className="btn btn-secondary">
            Open Tournament Page
          </Link>
        )}
      </div>

      {selectedTournament && (
        <div className="grid">
          <div className="card">
            <h2 style={{ marginBottom: '0.75rem' }}>2. Add Team</h2>
            <form onSubmit={handleCreateTeam}>
              <div className="form-group">
                <label>Team Name</label>
                <input value={teamName} onChange={(e) => setTeamName(e.target.value)} required placeholder="CSE Strikers" />
              </div>
              <div className="form-group">
                <label>Short Code (2-5 chars)</label>
                <input value={shortCode} onChange={(e) => setShortCode(e.target.value)} required minLength={2} maxLength={5} placeholder="CSES" />
              </div>
              <div className="form-group">
                <label>Captain Name</label>
                <input value={captainName} onChange={(e) => setCaptainName(e.target.value)} placeholder="Rohan Verma" />
              </div>
              <button type="submit" className="btn">Add Team</button>
            </form>
          </div>

          <div className="card">
            <h2 style={{ marginBottom: '0.75rem' }}>3. Schedule Match</h2>
            <form onSubmit={handleCreateMatch}>
              <div className="form-group">
                <label>Team A</label>
                <select value={teamAId} onChange={(e) => setTeamAId(e.target.value)} required>
                  <option value="">-- Select Team A --</option>
                  {teams.map((tm) => (
                    <option key={tm._id} value={tm._id}>{tm.name}</option>
                  ))}
                </select>
              </div>
              <div className="form-group">
                <label>Team B</label>
                <select value={teamBId} onChange={(e) => setTeamBId(e.target.value)} required>
                  <option value="">-- Select Team B --</option>
                  {teams.map((tm) => (
                    <option key={tm._id} value={tm._id}>{tm.name}</option>
                  ))}
                </select>
              </div>
              <div className="form-group">
                <label>Scheduled Date &amp; Time</label>
                <input type="datetime-local" value={scheduledAt} onChange={(e) => setScheduledAt(e.target.value)} required />
              </div>
              <div className="form-group">
                <label>Venue</label>
                <input value={venue} onChange={(e) => setVenue(e.target.value)} placeholder="Pitch 1" />
              </div>
              <button type="submit" className="btn">Schedule Match</button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
