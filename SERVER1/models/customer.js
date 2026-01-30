const mongoose = require('mongoose');

const CustomerSchema = new mongoose.Schema({
  name: { type: String, default: '' },
  email: { type: String, index: true, lowercase: true, trim: true },
  phone: { type: String, default: '' },
  city: { type: String, default: '' }
}, { timestamps: true });

CustomerSchema.virtual('customer_id').get(function(){ return this._id.toString(); });
CustomerSchema.set('toJSON', { virtuals: true });
CustomerSchema.set('toObject', { virtuals: true });

module.exports = mongoose.model('Customer', CustomerSchema);
