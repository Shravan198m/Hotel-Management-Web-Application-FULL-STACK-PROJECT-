// seed.js
require('dotenv').config();
const mongoose = require('mongoose');
const Room = require('./models/Room');

const MONGO_URI = process.env.MONGO_URI || 'mongodb://localhost:27017/sona_hotel';

mongoose.connect(MONGO_URI, { useNewUrlParser: true, useUnifiedTopology: true })
  .then(()=> seed())
  .catch(err => { console.error(err); process.exit(1); });

async function seed(){
  try {
    const sample = [
      { room_number: '101', type: 'Single', price: 1500, status: 'available', description: 'Cozy single room' },
      { room_number: '102', type: 'Double', price: 2500, status: 'available', description: 'Double with city view' },
      { room_number: '201', type: 'Deluxe', price: 4000, status: 'available', description: 'Deluxe ocean view' },
      { room_number: '301', type: 'Suite', price: 8000, status: 'available', description: 'Luxury Suite' }
    ];
    await Room.deleteMany({});
    await Room.insertMany(sample);
    console.log('Seeded rooms.');
  } catch (err) {
    console.error('Seed error:', err);
  } finally {
    mongoose.disconnect();
  }
}
