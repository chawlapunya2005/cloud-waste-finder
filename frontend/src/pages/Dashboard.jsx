import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Cell,
} from 'recharts';
import api from '../api/client';
import { formatMoney, pluralize } from '../utils/format';

const TEAM_COLORS = ['#2563eb', '#0ea5e9', '#6366f1', '#14b8a6', '#f59e0b', '#64748b'];

function Dashboard({ theme = 'light' }) {
  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const isDark = theme === 'dark';
  const chartColors = {
    grid: isDark ? '#1e293b' : '#e2e8f0',
    axis: isDark ? '#334155' : '#cbd5e1',
    tick: isDark ? '#94a3b8' : '#64748b',
    label: isDark ? '#f1f5f9' : '#0f172a',
    tooltipBg: isDark ? '#1e293b' : '#ffffff',
    tooltipBorder: isDark ? '#334155' : '#e2e8f0',
    cursor: isDark ? 'rgba(148, 163, 184, 0.08)' : 'rgba(15, 23, 42, 0.04)',
  };

  useEffect(() => {
    const loadSummary = async () => {
      try {
        const { data } = await api.get('/summary');
        setSummary(data);
      } catch {
        setError('Could not load the dashboard. Is the backend running?');
      } finally {
        setLoading(false);
      }
    };
    loadSummary();
  }, []);

  if (loading) {
    return (
      <div className="empty-state">
        <p>Loading dashboard...</p>
      </div>
    );
  }

  if (error) {
    return <div className="alert alert-error">{error}</div>;
  }

  const totalServers = summary.totalServers || 0;
  const pctOfFleet = (count) =>
    totalServers > 0 ? `${Math.round((count / totalServers) * 100)}% of fleet` : '0% of fleet';

  const totalCost = summary.totalMonthlyCost || 0;
  const pctOfSpend = (cost) =>
    totalCost > 0 ? `${Math.round((cost / totalCost) * 100)}% of spend` : '0% of spend';

  return (
    <div>
      <div className="page-header">
        <div>
          <h2 className="page-title">Dashboard</h2>
          <p className="page-subtitle">Monthly spend, potential savings, and fleet utilization</p>
        </div>
        <div className="toolbar-group">
          <Link to="/servers" className="btn-link secondary">
            Manage servers
          </Link>
          <Link to="/recommendations" className="btn-link">
            Review recommendations
          </Link>
        </div>
      </div>

      <div className="cards-grid cards-4">
        <div className="card">
          <p className="card-label">Total monthly cost</p>
          <p className="card-value">{formatMoney(summary.totalMonthlyCost)}</p>
          <p className="card-meta">Across {pluralize(summary.costByTeam.length, 'team')}</p>
        </div>
        <div className="card card-accent-orange">
          <p className="card-label">Potential savings</p>
          <p className="card-value orange">{formatMoney(summary.potentialSavings)}</p>
          <p className="card-meta">Pending recommendations</p>
        </div>
        <div className="card card-accent-green">
          <p className="card-label">Saved so far</p>
          <p className="card-value green">{formatMoney(summary.savedSoFar)}</p>
          <p className="card-meta">Accepted recommendations</p>
        </div>
        <div className="card card-accent-blue">
          <p className="card-label">Total servers</p>
          <p className="card-value">{totalServers}</p>
          <p className="card-meta">Tracked in inventory</p>
        </div>
      </div>

      <div className="cards-grid cards-3">
        <div className="card card-accent-red">
          <p className="card-label">
            <span>Idle servers</span>
            <span className="status-dot Idle" aria-hidden="true" />
          </p>
          <p className="card-value">{summary.counts.Idle}</p>
          <p className="card-meta">&lt; 5% CPU &middot; {pctOfFleet(summary.counts.Idle)}</p>
        </div>
        <div className="card card-accent-orange">
          <p className="card-label">
            <span>Oversized servers</span>
            <span className="status-dot Oversized" aria-hidden="true" />
          </p>
          <p className="card-value">{summary.counts.Oversized}</p>
          <p className="card-meta">5–19% CPU &middot; {pctOfFleet(summary.counts.Oversized)}</p>
        </div>
        <div className="card card-accent-green">
          <p className="card-label">
            <span>Healthy servers</span>
            <span className="status-dot Healthy" aria-hidden="true" />
          </p>
          <p className="card-value">{summary.counts.Healthy}</p>
          <p className="card-meta">&ge; 20% CPU &middot; {pctOfFleet(summary.counts.Healthy)}</p>
        </div>
      </div>

      <section className="panel">
        <div className="panel-header">
          <h3 className="panel-title">Cost by team</h3>
          <p className="panel-subtitle">Monthly infrastructure spend ranked highest to lowest</p>
        </div>

        {summary.costByTeam.length === 0 ? (
          <div className="empty-state">
            <p>No servers yet. Add servers to see team cost breakdown.</p>
          </div>
        ) : (
          <div className="team-grid">
            <div className="chart-box">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={summary.costByTeam}
                  layout="vertical"
                  margin={{ top: 4, right: 20, left: 8, bottom: 4 }}
                >
                  <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke={chartColors.grid} />
                  <XAxis
                    type="number"
                    tickFormatter={(v) => `₹${(v / 1000).toFixed(0)}k`}
                    tick={{ fontSize: 12, fill: chartColors.tick }}
                    axisLine={{ stroke: chartColors.axis }}
                    tickLine={false}
                  />
                  <YAxis
                    type="category"
                    dataKey="team"
                    width={84}
                    tick={{ fontSize: 13, fill: chartColors.label, fontWeight: 500 }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <Tooltip
                    cursor={{ fill: chartColors.cursor }}
                    formatter={(value) => [formatMoney(value), 'Monthly cost']}
                    contentStyle={{
                      backgroundColor: chartColors.tooltipBg,
                      borderRadius: '8px',
                      border: `1px solid ${chartColors.tooltipBorder}`,
                      color: chartColors.label,
                      boxShadow: '0 4px 12px rgba(15, 23, 42, 0.18)',
                      fontSize: '13px',
                    }}
                    itemStyle={{ color: chartColors.label }}
                    labelStyle={{ color: chartColors.label, fontWeight: 600 }}
                  />
                  <Bar dataKey="totalCost" radius={[0, 6, 6, 0]} barSize={24}>
                    {summary.costByTeam.map((entry, idx) => (
                      <Cell key={entry.team} fill={TEAM_COLORS[idx % TEAM_COLORS.length]} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>

            <ul className="team-list">
              {summary.costByTeam.map((item) => (
                <li key={item.team} className="team-list-item">
                  <div>
                    <div className="team-name">{item.team}</div>
                    <div className="team-servers">{pluralize(item.serverCount, 'server')}</div>
                  </div>
                  <div className="team-cost">
                    <strong>{formatMoney(item.totalCost)}</strong>
                    <span>{pctOfSpend(item.totalCost)}</span>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        )}
      </section>
    </div>
  );
}

export default Dashboard;
