const Server = require('../models/Server');
const Recommendation = require('../models/Recommendation');
const asyncHandler = require('../utils/asyncHandler');
const { analyzeServer } = require('../services/analysisService');

// POST /api/recommendations/analyze - check every server
const runAnalysis = asyncHandler(async (req, res) => {
  const servers = await Server.find();
  let created = 0;
  let updated = 0;
  let removed = 0;

  for (const server of servers) {
    const result = analyzeServer(server);
    const existing = await Recommendation.findOne({ server: server._id });

    // Healthy server: remove an old pending suggestion if there is one
    if (result.label === 'Healthy') {
      if (existing && existing.status === 'Pending') {
        await existing.deleteOne();
        removed++;
      }
      continue;
    }

    // Problem server with no suggestion yet: create one
        if (!existing) {
      try {
        await Recommendation.create({
          server: server._id,
          serverName: server.name,
          label: result.label,
          action: result.action,
          estimatedSaving: result.estimatedSaving,
        });
        created++;
      } catch (err) {
        // 11000 = duplicate key: another request created it a moment ago
        if (err.code !== 11000) throw err;
      }
    } else if (existing.status === 'Pending') {
      // Still pending: refresh it with the latest numbers
      existing.serverName = server.name;
      existing.label = result.label;
      existing.action = result.action;
      existing.estimatedSaving = result.estimatedSaving;
      await existing.save();
      updated++;
    }
    // Accepted or Ignored: leave it alone, the user already decided
  }

  res.json({ message: 'Analysis complete', created, updated, removed });
});

// GET /api/recommendations - list suggestions (optional ?status=Pending)
const getRecommendations = asyncHandler(async (req, res) => {
  const filter = {};
  if (req.query.status) filter.status = req.query.status;

  const recommendations = await Recommendation.find(filter).sort({
    estimatedSaving: -1, // biggest savings first
  });
  res.json(recommendations);
});

// PATCH /api/recommendations/:id - accept or ignore
const updateRecommendationStatus = asyncHandler(async (req, res) => {
  const { status } = req.body;

    if (!['Pending', 'Accepted', 'Ignored'].includes(status)) {
    return res
      .status(400)
      .json({ message: 'Status must be Pending, Accepted or Ignored' });
  }

  const recommendation = await Recommendation.findById(req.params.id);
  if (!recommendation) {
    return res.status(404).json({ message: 'Recommendation not found' });
  }

  recommendation.status = status;
  await recommendation.save();
  res.json(recommendation);
});

module.exports = { runAnalysis, getRecommendations, updateRecommendationStatus };