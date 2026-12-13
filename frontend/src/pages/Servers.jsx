import { useEffect, useState } from 'react';
import api from '../api/client';
import { formatMoney, pluralize } from '../utils/format';

const emptyForm = { name: '', monthlyCost: '', avgCpu: '', team: '' };
const HEALTH_FILTERS = ['All', 'Idle', 'Oversized', 'Healthy'];

function Servers() {
  const [servers, setServers] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState(null);
  const [editingName, setEditingName] = useState('');
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [deletingId, setDeletingId] = useState(null);
  const [error, setError] = useState('');
  const [formErrors, setFormErrors] = useState([]);
  const [search, setSearch] = useState('');
  const [healthFilter, setHealthFilter] = useState('All');

  const loadServers = async () => {
    try {
      const { data } = await api.get('/servers');
      setServers(data);
      setError('');
    } catch {
      setError('Could not load servers. Is the backend running?');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let active = true;
    const fetchInitial = async () => {
      try {
        const { data } = await api.get('/servers');
        if (!active) return;
        setServers(data);
        setError('');
      } catch {
        if (!active) return;
        setError('Could not load servers. Is the backend running?');
      } finally {
        if (active) setLoading(false);
      }
    };
    fetchInitial();
    return () => {
      active = false;
    };
  }, []);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormErrors([]);
    setSubmitting(true);

    // Empty boxes are sent as undefined, so the backend says "required"
    const payload = {
      name: form.name,
      monthlyCost: form.monthlyCost === '' ? undefined : Number(form.monthlyCost),
      avgCpu: form.avgCpu === '' ? undefined : Number(form.avgCpu),
      team: form.team,
    };

    try {
      if (editingId) {
        await api.put(`/servers/${editingId}`, payload);
      } else {
        await api.post('/servers', payload);
      }
      setForm(emptyForm);
      setEditingId(null);
      setEditingName('');
      await loadServers();
    } catch (err) {
      const data = err.response?.data;
      setFormErrors(data?.errors || [data?.message || 'Something went wrong']);
    } finally {
      setSubmitting(false);
    }
  };

  const handleEdit = (server) => {
    setEditingId(server._id);
    setEditingName(server.name);
    setForm({
      name: server.name,
      monthlyCost: server.monthlyCost,
      avgCpu: server.avgCpu,
      team: server.team,
    });
    setFormErrors([]);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleCancel = () => {
    setEditingId(null);
    setEditingName('');
    setForm(emptyForm);
    setFormErrors([]);
  };

  const handleDelete = async (server) => {
    if (!window.confirm(`Delete ${server.name}?`)) return;
    setDeletingId(server._id);
    try {
      await api.delete(`/servers/${server._id}`);
      if (editingId === server._id) {
        handleCancel();
      }
      await loadServers();
    } catch {
      setError('Could not delete the server.');
    } finally {
      setDeletingId(null);
    }
  };

  const healthCount = (label) =>
    label === 'All' ? servers.length : servers.filter((s) => s.health === label).length;

  const query = search.trim().toLowerCase();
  const visibleServers = servers.filter((server) => {
    const matchesHealth = healthFilter === 'All' || server.health === healthFilter;
    const matchesSearch =
      !query ||
      server.name.toLowerCase().includes(query) ||
      server.team.toLowerCase().includes(query);
    return matchesHealth && matchesSearch;
  });

  return (
    <div>
      <div className="page-header">
        <div>
          <h2 className="page-title">Servers</h2>
          <p className="page-subtitle">
            {pluralize(servers.length, 'server')} in inventory
          </p>
        </div>
      </div>

      <form className={`form-card ${editingId ? 'editing' : ''}`} onSubmit={handleSubmit}>
        <div className="form-card-header">
          <h3 className="form-card-title">
            {editingId ? `Edit server: ${editingName}` : 'Add a new server'}
          </h3>
          {editingId && <span className="badge Editing">Editing</span>}
        </div>

        <div className="form-grid">
          <label>
            Name
            <input
              name="name"
              value={form.name}
              onChange={handleChange}
              placeholder="web-server-1"
            />
          </label>
          <label>
            Monthly cost (₹)
            <input
              name="monthlyCost"
              type="number"
              min="0"
              value={form.monthlyCost}
              onChange={handleChange}
              placeholder="8000"
            />
          </label>
          <label>
            Average CPU (%)
            <input
              name="avgCpu"
              type="number"
              step="any"
              value={form.avgCpu}
              onChange={handleChange}
              placeholder="15"
            />
          </label>
          <label>
            Team
            <input
              name="team"
              value={form.team}
              onChange={handleChange}
              placeholder="Backend"
            />
          </label>

          <div className="form-actions">
            <button type="submit" disabled={submitting}>
              {submitting
                ? editingId
                  ? 'Saving...'
                  : 'Adding...'
                : editingId
                  ? 'Save changes'
                  : 'Add server'}
            </button>
            {editingId && (
              <button type="button" className="secondary" onClick={handleCancel}>
                Cancel
              </button>
            )}
          </div>
        </div>

        {formErrors.length > 0 && (
          <ul className="form-errors">
            {formErrors.map((message) => (
              <li key={message}>{message}</li>
            ))}
          </ul>
        )}
      </form>

      {servers.length > 0 && (
        <div className="toolbar">
          <div className="filters">
            {HEALTH_FILTERS.map((label) => (
              <button
                key={label}
                type="button"
                className={healthFilter === label ? 'active' : ''}
                onClick={() => setHealthFilter(label)}
              >
                {label} ({healthCount(label)})
              </button>
            ))}
          </div>

          <input
            type="search"
            className="search-input"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by server or team..."
            aria-label="Search servers by name or team"
          />
        </div>
      )}

      {loading && (
        <div className="empty-state">
          <p>Loading servers...</p>
        </div>
      )}

      {error && <div className="alert alert-error">{error}</div>}

      {!loading && !error && servers.length === 0 && (
        <div className="empty-state">
          <p>No servers yet. Add one above to start tracking utilization.</p>
        </div>
      )}

      {!loading && !error && servers.length > 0 && visibleServers.length === 0 && (
        <div className="empty-state">
          <p>No servers match your current filter or search.</p>
        </div>
      )}

      {visibleServers.length > 0 && (
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Name</th>
                <th>Team</th>
                <th className="num">Monthly cost</th>
                <th className="num">Avg CPU</th>
                <th>Health</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {visibleServers.map((server) => {
                const cpuWidth = Math.min(100, Math.max(0, Number(server.avgCpu) || 0));
                return (
                  <tr key={server._id}>
                    <td className="server-name">{server.name}</td>
                    <td>{server.team}</td>
                    <td className="num">{formatMoney(server.monthlyCost)}</td>
                    <td className="num">
                      <span className="cpu-cell">
                        <span className="cpu-bar" aria-hidden="true">
                          <span
                            className={`cpu-bar-fill ${server.health}`}
                            style={{ width: `${cpuWidth}%` }}
                          />
                        </span>
                        <span>{server.avgCpu}%</span>
                      </span>
                    </td>
                    <td>
                      <span className={`badge ${server.health}`}>{server.health}</span>
                    </td>
                    <td className="actions">
                      <button
                        type="button"
                        className="secondary sm"
                        onClick={() => handleEdit(server)}
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        className="danger sm"
                        disabled={deletingId === server._id}
                        onClick={() => handleDelete(server)}
                      >
                        {deletingId === server._id ? 'Deleting...' : 'Delete'}
                      </button>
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

export default Servers;
