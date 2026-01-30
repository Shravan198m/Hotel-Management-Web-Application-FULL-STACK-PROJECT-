const express = require('express');
const router = express.Router();
const Room = require('../models/Room');

// GET all rooms
router.get('/', async (req, res) => {
  try {
    const rooms = await Room.find().sort({ room_number: 1 });
    // return as array with fields frontend expects
    res.json(rooms.map(r => ({
      room_id: r._id.toString(),
      room_number: r.room_number,
      type: r.type,
      price: r.price,
      status: r.status,
      description: r.description
    })));
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch rooms' });
  }
});

// GET single room by id
router.get('/:id', async (req, res) => {
  try {
    const r = await Room.findById(req.params.id);
    if (!r) return res.status(404).json({ error: 'Room not found' });
    res.json({
      room_id: r._id.toString(),
      room_number: r.room_number,
      type: r.type,
      price: r.price,
      status: r.status,
      description: r.description
    });
  } catch (err) {
    res.status(400).json({ error: 'Invalid room id' });
  }
});

// Create room
router.post('/', async (req, res) => {
  try {
    const { room_number, type, price, status, description } = req.body;
    const r = new Room({ room_number, type, price, status, description });
    await r.save();
    res.status(201).json({ success: true, room_id: r._id.toString() });
  } catch (err) {
    // duplicate room_number handled here
    if (err.code === 11000) return res.status(400).json({ error: 'Room number already exists' });
    res.status(400).json({ error: err.message || 'Create room failed' });
  }
});

// Update room
router.put('/:id', async (req, res) => {
  try {
    const upd = (({ room_number, type, price, status, description }) => ({ room_number, type, price, status, description }))(req.body);
    await Room.findByIdAndUpdate(req.params.id, upd, { new: true, runValidators: true });
    res.json({ success: true });
  } catch (err) {
    res.status(400).json({ error: err.message || 'Update failed' });
  }
});

// Delete room
router.delete('/:id', async (req, res) => {
  try {
    await Room.findByIdAndDelete(req.params.id);
    res.json({ success: true });
  } catch (err) {
    res.status(400).json({ error: 'Delete failed' });
  }
});

module.exports = router;
