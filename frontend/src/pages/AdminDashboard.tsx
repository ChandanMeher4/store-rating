import React, { useEffect, useState } from 'react';
import api from '../api/axios';

const AdminDashboard: React.FC = () => {
  const [stats, setStats] = useState<any>(null);
  const [users, setUsers] = useState<any[]>([]);
  const [stores, setStores] = useState<any[]>([]);
  const [newUser, setNewUser] = useState({ name: '', email: '', password: '', address: '', role: 'NORMAL' });

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [st, us, sr] = await Promise.all([
        api.get('/admin/dashboard'),
        api.get('/admin/users'),
        api.get('/admin/stores')
      ]);
      setStats(st.data);
      setUsers(us.data);
      setStores(sr.data);
    } catch (e) {
      console.error(e);
    }
  };

  const handleAddUser = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api.post('/admin/users', newUser);
      alert('User added!');
      fetchData();
      setNewUser({ name: '', email: '', password: '', address: '', role: 'NORMAL' });
    } catch (err: any) {
      alert(err.response?.data?.error || 'Error adding user. Check constraints.');
    }
  };

  return (
    <div>
      <h1 style={{ marginBottom: '2rem' }}>System Administrator Dashboard</h1>

      <div className="grid" style={{ marginBottom: '2rem' }}>
        <div className="brutal-card primary">
          <h3>Total Users</h3>
          <p style={{ fontSize: '3rem', fontWeight: 900 }}>{stats?.totalUsers || 0}</p>
        </div>
        <div className="brutal-card secondary">
          <h3>Total Stores</h3>
          <p style={{ fontSize: '3rem', fontWeight: 900 }}>{stats?.totalStores || 0}</p>
        </div>
        <div className="brutal-card accent">
          <h3>Total Ratings</h3>
          <p style={{ fontSize: '3rem', fontWeight: 900 }}>{stats?.totalRatings || 0}</p>
        </div>
      </div>

      <div className="brutal-card">
        <h2>Add New User / Admin / Owner</h2>
        <form onSubmit={handleAddUser} className="grid" style={{ gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
          <input placeholder="Name (Min 20 chars)" value={newUser.name} onChange={e => setNewUser({...newUser, name: e.target.value})} required minLength={20} />
          <input placeholder="Email" type="email" value={newUser.email} onChange={e => setNewUser({...newUser, email: e.target.value})} required />
          <input placeholder="Password (8-16 chars)" type="password" value={newUser.password} onChange={e => setNewUser({...newUser, password: e.target.value})} required />
          <select value={newUser.role} onChange={e => setNewUser({...newUser, role: e.target.value})}>
            <option value="NORMAL">Normal User</option>
            <option value="ADMIN">System Administrator</option>
            <option value="STORE_OWNER">Store Owner</option>
          </select>
          <textarea placeholder="Address" value={newUser.address} onChange={e => setNewUser({...newUser, address: e.target.value})} required />
          <button type="submit" className="primary">Create User</button>
        </form>
      </div>

      <div className="brutal-card">
        <h2>Registered Users</h2>
        <div style={{ overflowX: 'auto' }}>
          <table>
            <thead>
              <tr>
                <th>Name</th>
                <th>Email</th>
                <th>Role</th>
                <th>Address</th>
              </tr>
            </thead>
            <tbody>
              {users.map(u => (
                <tr key={u.id}>
                  <td>{u.name}</td>
                  <td>{u.email}</td>
                  <td><strong>{u.role}</strong></td>
                  <td>{u.address}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="brutal-card">
        <h2>Registered Stores</h2>
        <div style={{ overflowX: 'auto' }}>
          <table>
            <thead>
              <tr>
                <th>Store Name</th>
                <th>Email</th>
                <th>Address</th>
                <th>Avg Rating</th>
              </tr>
            </thead>
            <tbody>
              {stores.map(s => (
                <tr key={s.id}>
                  <td>{s.name}</td>
                  <td>{s.email}</td>
                  <td>{s.address}</td>
                  <td>{s.averageRating > 0 ? s.averageRating.toFixed(1) : 'No Ratings'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;
