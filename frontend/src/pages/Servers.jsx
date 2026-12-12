import { useEffect, useState } from 'react';
import api from '../api/client';

const emptyForm = { name: '', monthlyCost: '', avgCpu: '', team: '' };
const formatMoney = (amount) => `₹${amount.toLocaleString('en-IN')}`;

function Servers() {
  const [servers, setServers] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [formErrors, setFormErrors] = useState([]);

  const loadServers = async () => {
    try {
      const { data } = await api.get('/servers');
      setServers(data);
      setError('');
    } catch (err) {
      setError('Could not load servers. Is the backend running?');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadServers();
  }, []);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormErrors([]);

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
      loadServers();
    } catch (err) {
      const data = err.response?.data;
      setFormErrors(data?.errors || [data?.message || 'Something went wrong']);
    }
  };

  const handleEdit = (server) => {
    setEditingId(server._id);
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
    setForm(emptyForm);
    setFormErrors([]);
  };

  const handleDelete = async (server) => {
    if (!window.confirm(`Delete ${server.name}?`)) return;
    try {
      await api.delete(`/servers/${server._id}`);
      loadServers();
    } catch (err) {
      setError('Could not delete the server.');
    }
  };

  return (
    <div>
      <h2>Servers</h2>

      <form className="form" onSubmit={handleSubmit}>
        <label>
          Name
          <input name="name" value={form.name} onChange={handleChange} placeholder="web-server-1" />
        </label>
        <label>
          Monthly cost (₹)
          <input name="monthlyCost" type="number" min="0" value={form.monthlyCost} onChange={handleChange} />
        </label>
        <label>
          Average CPU (%)
          <input name="avgCpu" type="number" step="any" value={form.avgCpu} onChange={handleChange} />
        </label>
        <label>
          Team
          <input name="team" value={form.team} onChange={handleChange} placeholder="Backend" />
        </label>

        <div className="form-actions">
          <button type="submit">{editingId ? 'Save changes' : 'Add server'}</button>
          {editingId && (
            <button type="button" className="secondary" onClick={handleCancel}>
              Cancel
            </button>
          )}
        </div>

        {formErrors.length > 0 && (
          <ul className="form-errors">
            {formErrors.map((message) => (
              <li key={message}>{message}</li>
            ))}
          </ul>
        )}
      </form>

      {loading && <p>Loading...</p>}
      {error && <p className="error">{error}</p>}

      {!loading && !error && servers.length === 0 && <p>No servers yet. Add one above.</p>}

      {servers.length > 0 && (
        <table>
          <thead>
            <tr>
              <th>Name</th>
              <th>Team</th>
              <th>Monthly cost</th>
              <th>Avg CPU</th>
              <th>Health</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {servers.map((server) => (
              <tr key={server._id}>
                <td>{server.name}</td>
                <td>{server.team}</td>
                <td>{formatMoney(server.monthlyCost)}</td>
                <td>{server.avgCpu}%</td>
                <td>
                  <span className={`badge ${server.health}`}>{server.health}</span>
                </td>
                <td className="actions">
                  <button type="button" onClick={() => handleEdit(server)}>Edit</button>
                  <button type="button" className="danger" onClick={() => handleDelete(server)}>
                    Delete
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}

export default Servers;