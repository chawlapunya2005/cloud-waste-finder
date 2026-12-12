import { useEffect, useState } from 'react';
import api from '../api/client';

const formatMoney = (amount) => `₹${amount.toLocaleString('en-IN')}`;
const FILTERS = ['All', 'Pending', 'Accepted', 'Ignored'];

function Recommendations() {
  const [items, setItems] = useState([]);
  const [filter, setFilter] = useState('All');
  const [loading, setLoading] = useState(true);
  const [analyzing, setAnalyzing] = useState(false);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  const loadItems = async () => {
    try {
      const { data } = await api.get('/recommendations');
      setItems(data);
      setError('');
    } catch (err) {
      setError('Could not load recommendations. Is the backend running?');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadItems();
  }, []);

  const handleAnalyze = async () => {
    setAnalyzing(true);
    setMessage('');
    try {
      const { data } = await api.post('/recommendations/analyze');
      setMessage(
        `Analysis complete: ${data.created} new, ${data.updated} updated, ${data.removed} removed.`
      );
      await loadItems();
    } catch (err) {
      setError('Analysis failed. Please try again.');
    } finally {
      setAnalyzing(false);
    }
  };

  const handleStatus = async (id, status) => {
    try {
      await api.patch(`/recommendations/${id}`, { status });
      await loadItems();
    } catch (err) {
      setError('Could not update the recommendation.');
    }
  };

  const countFor = (name) =>
    name === 'All' ? items.length : items.filter((i) => i.status === name).length;

  const visibleItems =
    filter === 'All' ? items : items.filter((i) => i.status === filter);

  const pendingSavings = items
    .filter((i) => i.status === 'Pending')
    .reduce((sum, i) => sum + i.estimatedSaving, 0);

  return (
    <div>
      <h2>Recommendations</h2>

      <div className="toolbar">
        <button type="button" onClick={handleAnalyze} disabled={analyzing}>
          {analyzing ? 'Analyzing...' : 'Run analysis'}
        </button>
        <span>Pending savings: <strong>{formatMoney(pendingSavings)}</strong> per month</span>
        {message && <p className="message">{message}</p>}
      </div>

      <div className="filters">
        {FILTERS.map((name) => (
          <button
            key={name}
            type="button"
            className={filter === name ? 'active' : ''}
            onClick={() => setFilter(name)}
          >
            {name} ({countFor(name)})
          </button>
        ))}
      </div>

      {loading && <p>Loading...</p>}
      {error && <p className="error">{error}</p>}

      {!loading && !error && visibleItems.length === 0 && (
        <p>No recommendations here. Add servers, then click "Run analysis".</p>
      )}

      {visibleItems.length > 0 && (
        <table>
          <thead>
            <tr>
              <th>Server</th>
              <th>Problem</th>
              <th>Suggestion</th>
              <th>Saving / month</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {visibleItems.map((item) => (
              <tr key={item._id}>
                <td>{item.serverName}</td>
                <td><span className={`badge ${item.label}`}>{item.label}</span></td>
                <td>{item.action}</td>
                <td>{formatMoney(item.estimatedSaving)}</td>
                <td><span className={`badge ${item.status}`}>{item.status}</span></td>
                                <td className="actions">
                  {item.status === 'Pending' ? (
                    <>
                      <button type="button" onClick={() => handleStatus(item._id, 'Accepted')}>
                        Accept
                      </button>
                      <button
                        type="button"
                        className="secondary"
                        onClick={() => handleStatus(item._id, 'Ignored')}
                      >
                        Ignore
                      </button>
                    </>
                  ) : (
                    <button
                      type="button"
                      className="secondary"
                      onClick={() => handleStatus(item._id, 'Pending')}
                    >
                      Undo
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}

export default Recommendations;