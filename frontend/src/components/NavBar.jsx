import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const NavBar = () => {
  const { user, role, token, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  if (!token) {
    return null;
  }

  const handleLogout = () => {
    logout();
    navigate('/', { replace: true });
  };

  return (
    <header className="navbar">
      <div className="navbar-inner">
        <Link to={role === 'doctor' ? '/doctor' : '/book'} className="brand">
          <div className="brand-icon">M</div>
          <div>
            <span className="brand-name">MediSlot</span>
            <span className="brand-tag">Your Health. Your Time. Your Appointment.</span>
          </div>
        </Link>

        <nav className="nav-links" aria-label="Primary Navigation">
          <Link
            to="/book"
            className={`nav-link ${location.pathname === '/book' ? 'active' : ''}`}
          >
            Book Appointment
          </Link>
          <Link
            to="/my-appointments"
            className={`nav-link ${
              location.pathname === '/my-appointments' ? 'active' : ''
            }`}
          >
            My Appointments
          </Link>
          {role === 'doctor' && (
            <Link
              to="/doctor"
              className={`nav-link ${location.pathname === '/doctor' ? 'active' : ''}`}
            >
              Doctor Panel
            </Link>
          )}
        </nav>

        <div className="nav-user">
          <div className="user-pill">
            <span>{user?.name || 'User'}</span>
            <span className="role-chip">{role}</span>
          </div>
          <button type="button" className="btn btn-ghost-light" onClick={handleLogout}>
            Logout
          </button>
        </div>
      </div>
    </header>
  );
};

export default NavBar;
