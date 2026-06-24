const mongoose = require('mongoose');

const apiKeySchema = new mongoose.Schema({
  key:       { type: String, required: true, unique: true },
  label:     { type: String, default: '', trim: true },
  userId:    { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  expiresAt: { type: Date, required: true },   // createdAt + 1 year
  isRevoked: { type: Boolean, default: false },
}, { timestamps: true });

// Virtual: computed status
apiKeySchema.virtual('status').get(function () {
  if (this.isRevoked)            return 'revoked';
  if (new Date() > this.expiresAt) return 'expired';
  return 'active';
});

module.exports = mongoose.model('ApiKey', apiKeySchema);
