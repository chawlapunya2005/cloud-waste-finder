const { analyzeServer } = require('../src/services/analysisService');

const makeServer = (avgCpu, monthlyCost = 10000) => ({ avgCpu, monthlyCost });

describe('analyzeServer', () => {
  test('under 5% CPU is Idle and saves the full cost', () => {
    const result = analyzeServer(makeServer(3, 8000));
    expect(result.label).toBe('Idle');
    expect(result.estimatedSaving).toBe(8000);
  });

  test('5% to 19% CPU is Oversized and saves 50%', () => {
    const result = analyzeServer(makeServer(12, 12000));
    expect(result.label).toBe('Oversized');
    expect(result.estimatedSaving).toBe(6000);
  });

  test('20% CPU or more is Healthy with no saving', () => {
    const result = analyzeServer(makeServer(55, 6000));
    expect(result.label).toBe('Healthy');
    expect(result.estimatedSaving).toBe(0);
  });

  test('boundary: exactly 5% is Oversized, not Idle', () => {
    expect(analyzeServer(makeServer(5)).label).toBe('Oversized');
  });

  test('boundary: exactly 20% is Healthy, not Oversized', () => {
    expect(analyzeServer(makeServer(20)).label).toBe('Healthy');
  });

  test('saving is rounded to a whole number', () => {
    const result = analyzeServer(makeServer(10, 12345));
    expect(Number.isInteger(result.estimatedSaving)).toBe(true);
  });

  test('uses custom rules when they are given', () => {
    const rules = { idleBelow: 10, oversizedBelow: 30, oversizedSavingPercent: 25 };
    const result = analyzeServer(makeServer(15, 1000), rules);
    expect(result.label).toBe('Oversized');
    expect(result.estimatedSaving).toBe(250);
  });
});