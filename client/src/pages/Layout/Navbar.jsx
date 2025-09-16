import { Link, useNavigate } from 'react-router-dom';
import useAuth from '../../store/auth';
import { useState } from 'react';

export default function Navbar() {
  const { token, user, logout } = useAuth();
  const navigate = useNavigate();
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  return (
    <nav className="modern-nav">
      <div className="nav-container">
        <Link to="/" className="nav-brand">
          <span className="brand-icon">🎉</span>
          Evento
        </Link>

        <div className={`nav-menu ${isMenuOpen ? 'active' : ''}`}>
          <div className="nav-links">
            {/* Existing links */}
            <Link to="/blogs" className="nav-link">Blogs</Link>  {/* New Blogs link */}
            {token && <Link to="/dashboard" className="nav-link">My Tickets</Link>}
            {user?.role === 'organizer' && <Link to="/create" className="nav-link">Create Event</Link>}
          </div>

          <div className="nav-auth">
            {!token ? (
              <>
                <Link to="/login" className="nav-link">Login</Link>
                <Link to="/register" className="nav-btn">Sign Up</Link>
              </>
            ) : (
              <div className="user-menu">
                <span className="user-greeting">Hello, {user.name}</span>
                <button
                  className="logout-btn"
                  onClick={() => {
                    logout();
                    navigate('/');
                  }}
                >
                  Logout
                </button>
              </div>
            )}
          </div>
        </div>

        <button 
          className="hamburger"
          onClick={() => setIsMenuOpen(!isMenuOpen)}
        >
          <span></span>
          <span></span>
          <span></span>
        </button>
      </div>
    </nav>
  );
}