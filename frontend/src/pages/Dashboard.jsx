import { useEffect, useState } from 'react';
import api from '../api/client';

const formatMoney = (amount) => `₹${amount.toLocaleString('en-IN')}`;

function Dashboard() {
  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const loadSummary = async () => {
      try {
        const { data } = await api.get('/summary');
        setSummary(data);
      } catch (err) {
        setError('Could not load the dashboard. Is the backend running?');
      } finally {
        setLoading(false);
      }
    };
    loadSummary();
  }, []);

  if (loading) return <p>Loading...</p>;
  if (error) return <p className="error">{error}</p>;

  return (
    <div>
      <h2>Dashboard</h2>

      <div className="cards">
        <div className="card">
          <h3>Total monthly cost</h3>
          <p>{formatMoney(summary.totalMonthlyCost)}</p>
        </div>
        <div className="card orange">
          <h3>Potential savings</h3>
          <p>{formatMoney(summary.potentialSavings)}</p>
        </div>
        <div className="card green">
          <h3>Saved so far</h3>
          <p>{formatMoney(summary.savedSoFar)}</p>
        </div>
        <div className="card">
          <h3>Total servers</h3>
          <p>{summary.totalServers}</p>
        </div>
      </div>

      <div className="cards">
        <div className="card">
          <h3>Idle servers</h3>
          <p>{summary.counts.Idle}</p>
        </div>
        <div className="card">
          <h3>Oversized servers</h3>
          <p>{summary.counts.Oversized}</p>
        </div>
        <div className="card">
          <h3>Healthy servers</h3>
          <p>{summary.counts.Healthy}</p>
        </div>
      </div>

      <h3>Cost by team</h3>
      <ul>
        {summary.costByTeam.map((item) => (
          <li key={item.team}>
            {item.team}: {formatMoney(item.totalCost)} ({item.serverCount} servers)
          </li>
        ))}
      </ul>
    </div>
  );
}

export default Dashboard;