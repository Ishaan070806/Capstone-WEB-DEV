import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  return (
    <nav className="navbar">
      <Link to="/" className="nav-brand">
        LiveScore
      </Link>
      <div className="nav-links">
        <Link to="/">Tournaments</Link>
        {user && (user.role === 'organiser' || user.role === 'admin') && (
          <Link to="/organiser">Organiser Dashboard</Link>
        )}
        {user && user.role === 'admin' && <Link to="/admin">Admin Approvals</Link>}
        {user ? (
          <>
            <span className="role-badge">
              {user.name} ({user.role})
            </span>
            <button onClick={handleLogout} className="btn btn-secondary">
              Logout
            </button>
          </>
        ) : (
          <>
            <Link to="/login">Login</Link>
            <Link to="/register" className="btn">
              Register
            </Link>
          </>
        )}
      </div>
    </nav>
  );
}
