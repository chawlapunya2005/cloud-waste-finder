const request = require('supertest');
const app = require('../src/app');

describe('API basics', () => {
  test('GET /api/health returns ok', async () => {
    const res = await request(app).get('/api/health');
    expect(res.statusCode).toBe(200);
    expect(res.body.status).toBe('ok');
  });

  test('unknown route returns 404 with a message', async () => {
    const res = await request(app).get('/api/does-not-exist');
    expect(res.statusCode).toBe(404);
    expect(res.body.message).toMatch(/Route not found/);
  });
});

describe('POST /api/servers validation', () => {
  test('rejects CPU above 100', async () => {
    const res = await request(app)
      .post('/api/servers')
      .send({ name: 'bad-server', monthlyCost: 1000, avgCpu: 150, team: 'Ops' });
    expect(res.statusCode).toBe(400);
    expect(res.body.errors).toContain('CPU cannot be above 100');
  });

  test('rejects a negative cost', async () => {
    const res = await request(app)
      .post('/api/servers')
      .send({ name: 'bad-server', monthlyCost: -5, avgCpu: 10, team: 'Ops' });
    expect(res.statusCode).toBe(400);
    expect(res.body.errors).toContain('Monthly cost cannot be negative');
  });

  test('rejects an empty body with one error per missing field', async () => {
    const res = await request(app).post('/api/servers').send({});
    expect(res.statusCode).toBe(400);
    expect(res.body.errors).toHaveLength(4);
  });
});