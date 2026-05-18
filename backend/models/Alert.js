const mongoose = require('mongoose');

const AlertSchema = new mongoose.Schema({
  title: { type: String, required: true },
  type: { type: String, required: true }, // e.g., Earthquake, Flood, Fire
  severity: { type: String, enum: ['Low', 'Moderate', 'High', 'Critical'], required: true },
  description: { type: String },
  location: {
    lat: { type: Number, required: true },
    lng: { type: Number, required: true }
  },
  status: { type: String, enum: ['Active', 'Resolved'], default: 'Active' },
  createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  externalId: { type: String, unique: true, sparse: true } // For 3rd party API deduplication
}, { timestamps: true });

module.exports = mongoose.model('Alert', AlertSchema);
