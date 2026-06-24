import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import api from '../api/axios';
import { Link, useNavigate } from 'react-router-dom';

const Register: React.FC = () => {
  const [formData, setFormData] = useState({ name: '', email: '', password: '', address: '' });
  const [error, setError] = useState('');
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const { data } = await api.post('/auth/register', formData);
      login(data.token, data.user);
      navigate('/');
    } catch (err: any) {
      if (err.response?.data?.errors) {
        setError(err.response.data.errors.map((e: any) => e.msg).join(', '));
      } else {
        setError(err.response?.data?.error || 'Registration failed');
      }
    }
  };

  return (
    <div style={{ maxWidth: '500px', margin: '4rem auto' }} className="brutal-card">
      <h2>Create Account</h2>
      {error && <div className="error-text">{error}</div>}
      <form onSubmit={handleRegister} style={{ display: 'flex', flexDirection: 'column', gap: '1rem', marginTop: '1rem' }}>
        <div>
          <label>Full Name (Min 20 characters)</label>
          <input type="text" value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} required minLength={20} maxLength={60} />
        </div>
        <div>
          <label>Email</label>
          <input type="email" value={formData.email} onChange={e => setFormData({...formData, email: e.target.value})} required />
        </div>
        <div>
          <label>Address</label>
          <textarea value={formData.address} onChange={e => setFormData({...formData, address: e.target.value})} required maxLength={400} />
        </div>
        <div>
          <label>Password (8-16 chars, 1 Uppercase, 1 Special)</label>
          <input type="password" value={formData.password} onChange={e => setFormData({...formData, password: e.target.value})} required minLength={8} maxLength={16} />
        </div>
        <button type="submit" className="secondary" style={{ marginTop: '1rem' }}>Register</button>
      </form>
      <p style={{ marginTop: '1rem' }}>Already have an account? <Link to="/login" style={{ fontWeight: 'bold', textDecoration: 'underline' }}>Login</Link></p>
    </div>
  );
};

export default Register;
