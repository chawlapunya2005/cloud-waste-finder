const mongoose = require('mongoose');

const serverSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Server name is required'],
      trim: true,
    },
    monthlyCost: {
      type: Number,
      required: [true, 'Monthly cost is required'],
      min: [0, 'Monthly cost cannot be negative'],
    },
    avgCpu: {
      type: Number,
      required: [true, 'Average CPU % is required'],
      min: [0, 'CPU cannot be below 0'],
      max: [100, 'CPU cannot be above 100'],
    },
    team: {
      type: String,
      required: [true, 'Team is required'],
      trim: true,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Server', serverSchema);