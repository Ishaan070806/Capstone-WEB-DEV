import { useState, useEffect, useCallback } from 'react';
import { useAuth } from '../context/AuthContext';

export default function AdminDashboard() {
  const { authFetch } = useAuth();
  const [tournaments, setTournaments] = useState([]);
  const [users, setUsers] = useState([]);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  const loadAll = useCallback(async () => {
    try {
      const [tRes, uRes] = await Promise.all([
        authFetch('/tournaments/admin/all'),
        authFetch('/auth/users'),
      ]);
      const [tData, uData] = await Promise.all([tRes.json(), uRes.json()]);
      if (!tRes.ok) throw new Error(tData.message || 'Failed to load tournaments');
      if (!uRes.ok) throw new Error(uData.message || 'Failed to load users');
      setTournaments(tData.data || []);
      setUsers(uData.data || []);
    } catch (err) {
      setError(err.message);
    }
  }, [authFetch]);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  const handleStatusChange = async (id, status) => {
    setError('');
    setMessage('');
    try {
      const res = await authFetch(`/tournaments/${id}/approve`, {
        method: 'PATCH',
        body: JSON.stringify({ status }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Failed to update status');
      setMessage(`Tournament marked as ${status}.`);
      loadAll();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleRoleChange = async (userId, newRole) => {
    setError('');
    setMessage('');
    try {
      const res = await authFetch(`/auth/users/${userId}/role`, {
        method: 'PATCH',
        body: JSON.stringify({ role: newRole }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Failed to update user role');
      setMessage(`Updated ${data.data.name}'s role to ${data.data.role}.`);
      loadAll();
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div className="container">
      <h1 style={{ marginBottom: '1rem' }}>Admin Control Panel</h1>
      {error && <div className="error-msg">{error}</div>}
      {message && <div className="success-msg">{message}</div>}

      <div className="card">
        <h2 style={{ marginBottom: '0.75rem' }}>Tournament Approvals</h2>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Tournament</th>
                <th>Sport</th>
                <th>Organiser</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {tournaments.map((t) => (
                <tr key={t._id}>
                  <td><strong>{t.name}</strong></td>
                  <td>{t.sport}</td>
                  <td>{t.organiser?.name} ({t.organiser?.email})</td>
                  <td><span className={`badge badge-${t.status}`}>{t.status}</span></td>
                  <td style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                    <button
                      className="btn"
                      onClick={() => handleStatusChange(t._id, 'approved')}
                    >
                      Approve
                    </button>
                    <button
                      className="btn btn-danger"
                      onClick={() => handleStatusChange(t._id, 'rejected')}
                    >
                      Reject
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="card">
        <h2 style={{ marginBottom: '0.75rem' }}>User Role Management</h2>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Name</th>
                <th>Email</th>
                <th>Current Role</th>
                <th>Assign Role</th>
              </tr>
            </thead>
            <tbody>
              {users.map((u) => (
                <tr key={u._id}>
                  <td><strong>{u.name}</strong></td>
                  <td>{u.email}</td>
                  <td><span className="role-badge">{u.role}</span></td>
                  <td>
                    <select
                      value={u.role}
                      onChange={(e) => handleRoleChange(u._id, e.target.value)}
                      style={{
                        padding: '0.4rem 0.6rem',
                        background: 'var(--bg)',
                        border: '1px solid var(--border)',
                        borderRadius: '6px',
                        color: 'var(--text)',
                      }}
                    >
                      <option value="viewer">viewer</option>
                      <option value="scorer">scorer</option>
                      <option value="organiser">organiser</option>
                      <option value="admin">admin</option>
                    </select>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
