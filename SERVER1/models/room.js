const mongoose = require('mongoose');

const RoomSchema = new mongoose.Schema({
  room_number: { type: String, required: true, unique: true },
  type: { type: String, default: 'Single' },
  price: { type: Number, default: 0 },
  status: { type: String, enum: ['available','occupied','maintenance'], default: 'available' },
  description: { type: String, default: '' }
}, { timestamps: true });

// Virtual id compatibility (frontend expects room_id)
RoomSchema.virtual('room_id').get(function(){ return this._id.toString(); });
RoomSchema.set('toJSON', { virtuals: true });
RoomSchema.set('toObject', { virtuals: true });

module.exports = mongoose.model('Room', RoomSchema);
