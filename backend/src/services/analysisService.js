const defaultRules = require('../config/analysisRules');

const analyzeServer = (server, rules = defaultRules) => {
  const { idleBelow, oversizedBelow, oversizedSavingPercent } = rules;

  if (server.avgCpu < idleBelow) {
    return {
      label: 'Idle',
      action: 'Shut it down',
      estimatedSaving: server.monthlyCost,
    };
  }

  if (server.avgCpu < oversizedBelow) {
    return {
      label: 'Oversized',
      action: 'Switch to a smaller server',
      estimatedSaving: Math.round((server.monthlyCost * oversizedSavingPercent) / 100),
    };
  }

  return { label: 'Healthy', action: 'No action needed', estimatedSaving: 0 };
};

module.exports = { analyzeServer };