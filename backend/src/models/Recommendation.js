const mongoose = require('mongoose');

const recommendationSchema = new mongoose.Schema(
  {
    server: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Server',
      required: true,
      unique: true, // only one recommendation per server
    },
    serverName: { type: String, required: true },
    label: { type: String, enum: ['Idle', 'Oversized'], required: true },
    action: { type: String, required: true },
    estimatedSaving: { type: Number, required: true, min: 0 },
    status: {
      type: String,
      enum: ['Pending', 'Accepted', 'Ignored'],
      default: 'Pending',
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Recommendation', recommendationSchema);