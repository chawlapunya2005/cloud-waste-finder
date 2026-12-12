require('dotenv').config();
const dns = require('dns');
dns.setServers(['8.8.8.8', '1.1.1.1']);
const mongoose = require('mongoose');
const connectDB = require('./config/db');
const Server = require('./models/Server');
const Recommendation = require('./models/Recommendation');

const sampleServers = [
  { name: 'web-server-1', monthlyCost: 8000, avgCpu: 3, team: 'Backend' },
  { name: 'web-server-2', monthlyCost: 8000, avgCpu: 62, team: 'Backend' },
  { name: 'db-primary', monthlyCost: 25000, avgCpu: 48, team: 'Data' },
  { name: 'db-replica', monthlyCost: 20000, avgCpu: 11, team: 'Data' },
  { name: 'staging-api', monthlyCost: 6000, avgCpu: 2, team: 'QA' },
  { name: 'ml-training', monthlyCost: 40000, avgCpu: 18, team: 'AI' },
  { name: 'cache-node', monthlyCost: 5000, avgCpu: 35, team: 'Backend' },
  { name: 'batch-worker', monthlyCost: 12000, avgCpu: 7, team: 'Ops' },
];

const seed = async () => {
  await connectDB();
  await Recommendation.deleteMany();
  await Server.deleteMany();
  await Server.insertMany(sampleServers);
  console.log(`Seeded ${sampleServers.length} sample servers`);
  await mongoose.disconnect();
};

seed().catch((err) => {
  console.error(err);
  process.exit(1);
});
