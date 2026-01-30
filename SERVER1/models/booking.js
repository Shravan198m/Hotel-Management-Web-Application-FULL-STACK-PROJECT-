const mongoose = require('mongoose');

const BookingSchema = new mongoose.Schema({
  customer: { type: mongoose.Schema.Types.ObjectId, ref: 'Customer', required: true },
  room: { type: mongoose.Schema.Types.ObjectId, ref: 'Room', required: true },
  check_in: { type: Date },
  check_out: { type: Date },
  total_amount: { type: Number, default: 0 },
  status: { type: String, enum: ['pending','confirmed','checked_in','checked_out','cancelled'], default: 'confirmed' }
}, { timestamps: true });

BookingSchema.virtual('booking_id').get(function(){ return this._id.toString(); });
BookingSchema.set('toJSON', { virtuals: true });
BookingSchema.set('toObject', { virtuals: true });

module.exports = mongoose.model('Booking', BookingSchema);
