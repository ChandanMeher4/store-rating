import React from 'react';
import { useAuth } from '../context/AuthContext';
import { Link } from 'react-router-dom';

const Navbar: React.FC = () => {
  const { user, logout } = useAuth();

  return (
    <nav className="nav-bar">
      <Link to="/" className="nav-brand">RateTheStore_</Link>
      <div className="flex">
        {user ? (
          <>
            <span style={{ fontWeight: 'bold' }}>Hi, {user.name.split(' ')[0]} ({user.role})</span>
            <button onClick={logout} style={{ backgroundColor: '#fff', padding: '0.5rem 1rem' }}>Logout</button>
          </>
        ) : (
          <>
            <Link to="/login"><button style={{ backgroundColor: '#fff' }}>Login</button></Link>
            <Link to="/register"><button>Register</button></Link>
          </>
        )}
      </div>
    </nav>
  );
};

export default Navbar;
