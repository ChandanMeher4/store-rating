import React, { useEffect, useState } from 'react';
import api from '../api/axios';

const UserDashboard: React.FC = () => {
  const [stores, setStores] = useState<any[]>([]);
  const [search, setSearch] = useState('');

  const fetchStores = async () => {
    try {
      const { data } = await api.get(`/user/stores?search=${search}`);
      setStores(data);
    } catch (e) {
      console.error(e);
    }
  };

  useEffect(() => {
    fetchStores();
  }, [search]);

  const handleRate = async (storeId: string, score: number) => {
    try {
      await api.post(`/user/stores/${storeId}/rate`, { score });
      fetchStores();
    } catch (e) {
      alert('Failed to submit rating.');
    }
  };

  return (
    <div>
      <h1 style={{ marginBottom: '2rem' }}>Store Directory</h1>

      <input 
        type="text" 
        placeholder="Search stores by Name or Address..." 
        value={search}
        onChange={e => setSearch(e.target.value)}
        style={{ marginBottom: '2rem', padding: '1rem', fontSize: '1.2rem', border: '4px solid #111' }}
      />

      <div className="grid">
        {stores.map(store => (
          <div key={store.id} className="brutal-card">
            <h3>{store.name}</h3>
            <p style={{ marginBottom: '1rem' }}>{store.address}</p>
            
            <div style={{ background: '#f0f0f0', padding: '1rem', marginBottom: '1rem', border: '2px solid #111' }}>
              <strong>Overall Rating:</strong> {store.averageRating > 0 ? store.averageRating.toFixed(1) + ' / 5' : 'No Ratings'}
            </div>

            <div style={{ background: '#ffe6e6', padding: '1rem', border: '2px solid var(--primary)' }}>
              <strong>Your Rating:</strong> {store.userRating ? store.userRating : 'Not rated yet'}
              
              <div style={{ marginTop: '1rem', display: 'flex', gap: '0.5rem' }}>
                {[1, 2, 3, 4, 5].map(score => (
                  <button 
                    key={score}
                    onClick={() => handleRate(store.id, score)}
                    style={{ 
                      padding: '0.5rem', 
                      background: store.userRating === score ? 'var(--primary)' : '#fff',
                      color: store.userRating === score ? '#fff' : '#111'
                    }}
                  >
                    {score}★
                  </button>
                ))}
              </div>
            </div>
          </div>
        ))}
        {stores.length === 0 && <p>No stores found.</p>}
      </div>
    </div>
  );
};

export default UserDashboard;
