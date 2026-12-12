const Server = require('../models/Server');
const Recommendation = require('../models/Recommendation');
const asyncHandler = require('../utils/asyncHandler');
const { analyzeServer } = require('../services/analysisService');

// GET /api/servers - list all servers
const getServers = asyncHandler(async (req, res) => {
  const servers = await Server.find().sort({ createdAt: -1 });
  const result = servers.map((server) => ({
    ...server.toObject(),
    health: analyzeServer(server).label,
  }));
  res.json(result);
});

// GET /api/servers/:id - get one server
const getServerById = asyncHandler(async (req, res) => {
  const server = await Server.findById(req.params.id);
  if (!server) {
    return res.status(404).json({ message: 'Server not found' });
  }
  res.json(server);
});

// POST /api/servers - add a server
const createServer = asyncHandler(async (req, res) => {
  const { name, monthlyCost, avgCpu, team } = req.body;
  const server = await Server.create({ name, monthlyCost, avgCpu, team });
  res.status(201).json(server);
});

// PUT /api/servers/:id - edit a server
const updateServer = asyncHandler(async (req, res) => {
  const server = await Server.findById(req.params.id);
  if (!server) {
    return res.status(404).json({ message: 'Server not found' });
  }

  const { name, monthlyCost, avgCpu, team } = req.body;
  if (name !== undefined) server.name = name;
  if (monthlyCost !== undefined) server.monthlyCost = monthlyCost;
  if (avgCpu !== undefined) server.avgCpu = avgCpu;
  if (team !== undefined) server.team = team;

  await server.save(); // runs the schema validation again
  res.json(server);
});

// DELETE /api/servers/:id - delete a server
const deleteServer = asyncHandler(async (req, res) => {
  const server = await Server.findByIdAndDelete(req.params.id);
  if (!server) {
    return res.status(404).json({ message: 'Server not found' });
  }
  await Recommendation.deleteOne({ server: server._id });
  res.json({ message: 'Server deleted' });
});

module.exports = {
  getServers,
  getServerById,
  createServer,
  updateServer,
  deleteServer,
};