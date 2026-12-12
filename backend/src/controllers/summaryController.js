const Server = require('../models/Server');
const Recommendation = require('../models/Recommendation');
const asyncHandler = require('../utils/asyncHandler');
const { analyzeServer } = require('../services/analysisService');

// GET /api/summary - all the numbers the dashboard needs
const getSummary = asyncHandler(async (req, res) => {
  const servers = await Server.find();

  // Total money spent per month
  const totalMonthlyCost = servers.reduce((sum, s) => sum + s.monthlyCost, 0);

  // How many servers are Idle, Oversized or Healthy
  const counts = { Idle: 0, Oversized: 0, Healthy: 0 };
  servers.forEach((s) => {
    counts[analyzeServer(s).label]++;
  });

  // Cost per team (MongoDB groups the servers by team)
  const costByTeam = await Server.aggregate([
    {
      $group: {
        _id: '$team',
        totalCost: { $sum: '$monthlyCost' },
        serverCount: { $sum: 1 },
      },
    },
    { $sort: { totalCost: -1 } },
    { $project: { _id: 0, team: '$_id', totalCost: 1, serverCount: 1 } },
  ]);

  // Savings added up by status (Pending, Accepted, Ignored)
  const savingsByStatus = await Recommendation.aggregate([
    { $group: { _id: '$status', total: { $sum: '$estimatedSaving' } } },
  ]);
  const savings = { Pending: 0, Accepted: 0, Ignored: 0 };
  savingsByStatus.forEach((item) => {
    savings[item._id] = item.total;
  });

  res.json({
    totalServers: servers.length,
    totalMonthlyCost,
    potentialSavings: savings.Pending, // could still be saved
    savedSoFar: savings.Accepted,      // already saved
    counts,
    costByTeam,
  });
});

module.exports = { getSummary };