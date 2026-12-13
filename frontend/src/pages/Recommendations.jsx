import { useEffect, useState } from 'react';
import api from '../api/client';
import { formatMoney } from '../utils/format';

const FILTERS = ['All', 'Pending', 'Accepted', 'Ignored'];

function Recommendations() {
  const [items, setItems] = useState([]);
  const [filter, setFilter] = useState('All');
  const [loading, setLoading] = useState(true);
  const [analyzing, setAnalyzing] = useState(false);
  const [updatingId, setUpdatingId] = useState(null);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  const loadItems = async () => {
    try {
      const { data } = await api.get('/recommendations');
      setItems(data);
      setError('');
    } catch {
      setError('Could not load recommendations. Is the backend running?');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let active = true;
    const fetchInitial = async () => {
      try {
        const { data } = await api.get('/recommendations');
        if (!active) return;
        setItems(data);
        setError('');
      } catch {
        if (!active) return;
        setError('Could not load recommendations. Is the backend running?');
      } finally {
        if (active) setLoading(false);
      }
    };
    fetchInitial();
    return () => {
      active = false;
    };
  }, []);

  const handleAnalyze = async () => {
    setAnalyzing(true);
    setMessage('');
    setError('');
    try {
      const { data } = await api.post('/recommendations/analyze');
      setMessage(
        `Analysis complete: ${data.created} new, ${data.updated} updated, ${data.removed} removed.`
      );
      await loadItems();
    } catch {
      setError('Analysis failed. Please try again.');
    } finally {
      setAnalyzing(false);
    }
  };

  const handleStatus = async (id, status) => {
    setUpdatingId(id);
    setError('');
    try {
      await api.patch(`/recommendations/${id}`, { status });
      await loadItems();
    } catch {
      setError('Could not update the recommendation.');
    } finally {
      setUpdatingId(null);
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
      <div className="page-header">
        <div>
          <h2 className="page-title">Recommendations</h2>
          <p className="page-subtitle">
            Review waste findings and track accepted cost savings
          </p>
        </div>

        <div className="toolbar-group">
          <span className="savings-pill">
            Pending savings: <strong>{formatMoney(pendingSavings)}</strong> / mo
          </span>
          <button type="button" onClick={handleAnalyze} disabled={analyzing}>
            {analyzing ? 'Analyzing...' : 'Run analysis'}
          </button>
        </div>
      </div>

      {message && <div className="alert alert-success">{message}</div>}
      {error && <div className="alert alert-error">{error}</div>}

      <div className="toolbar">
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
      </div>

      {loading && (
        <div className="empty-state">
          <p>Loading recommendations...</p>
        </div>
      )}

      {!loading && !error && items.length === 0 && (
        <div className="empty-state">
          <p>No recommendations yet. Add servers, then click &quot;Run analysis&quot;.</p>
        </div>
      )}

      {!loading && !error && items.length > 0 && visibleItems.length === 0 && (
        <div className="empty-state">
          <p>No {filter.toLowerCase()} recommendations.</p>
        </div>
      )}

      {visibleItems.length > 0 && (
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Server</th>
                <th>Problem</th>
                <th>Suggestion</th>
                <th className="num">Saving / month</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {visibleItems.map((item) => {
                const isUpdating = updatingId === item._id;
                return (
                  <tr key={item._id}>
                    <td className="server-name">{item.serverName}</td>
                    <td>
                      <span className={`badge ${item.label}`}>{item.label}</span>
                    </td>
                    <td>{item.action}</td>
                    <td className="num">{formatMoney(item.estimatedSaving)}</td>
                    <td>
                      <span className={`badge ${item.status}`}>{item.status}</span>
                    </td>
                    <td className="actions">
                      {item.status === 'Pending' ? (
                        <>
                          <button
                            type="button"
                            className="sm"
                            disabled={isUpdating}
                            onClick={() => handleStatus(item._id, 'Accepted')}
                          >
                            Accept
                          </button>
                          <button
                            type="button"
                            className="secondary sm"
                            disabled={isUpdating}
                            onClick={() => handleStatus(item._id, 'Ignored')}
                          >
                            Ignore
                          </button>
                        </>
                      ) : (
                        <button
                          type="button"
                          className="secondary sm"
                          disabled={isUpdating}
                          onClick={() => handleStatus(item._id, 'Pending')}
                        >
                          Undo
                        </button>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

export default Recommendations;
