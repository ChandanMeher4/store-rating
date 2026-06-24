import React, { useEffect, useState } from 'react';
import api from '../api/axios';

const OwnerDashboard: React.FC = () => {
  const [dashboardData, setDashboardData] = useState<any[]>([]);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const { data } = await api.get('/owner/dashboard');
        setDashboardData(data);
      } catch (e) {
        console.error(e);
      }
    };
    fetchData();
  }, []);

  return (
    <div>
      <h1 style={{ marginBottom: '2rem' }}>Store Owner Dashboard</h1>

      {dashboardData.map(store => (
        <div key={store.storeId} className="brutal-card">
          <h2>{store.storeName}</h2>
          <div className="flex" style={{ margin: '1rem 0' }}>
            <div style={{ background: 'var(--accent)', padding: '1rem', border: '2px solid #111' }}>
              <strong>Average Rating:</strong> {store.averageRating > 0 ? store.averageRating.toFixed(1) : 'N/A'}
            </div>
            <div style={{ background: '#e6f0ff', padding: '1rem', border: '2px solid #111' }}>
              <strong>Total Ratings:</strong> {store.totalRatings}
            </div>
          </div>

          <h3 style={{ marginTop: '2rem' }}>Recent Ratings</h3>
          {store.ratings.length > 0 ? (
            <div style={{ overflowX: 'auto' }}>
              <table>
                <thead>
                  <tr>
                    <th>User Name</th>
                    <th>Email</th>
                    <th>Score Given</th>
                  </tr>
                </thead>
                <tbody>
                  {store.ratings.map((r: any) => (
                    <tr key={r.ratingId}>
                      <td>{r.userName}</td>
                      <td>{r.userEmail}</td>
                      <td><strong>{r.score} ★</strong></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <p>No ratings received yet.</p>
          )}
        </div>
      ))}
      
      {dashboardData.length === 0 && (
        <div className="brutal-card">
          <p>You don't own any stores yet. Ask a System Administrator to assign a store to your account.</p>
        </div>
      )}
    </div>
  );
};

export default OwnerDashboard;
