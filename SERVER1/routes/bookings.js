const express = require('express');
const router = express.Router();
const Booking = require('../models/Booking');
const Room = require('../models/Room');
const Customer = require('../models/Customer');

/**
 * GET /  -> list all bookings (admin view)
 */
router.get('/', async (req, res) => {
  try {
    const bookings = await Booking.find().populate('room').populate('customer').sort({ createdAt: -1 });
    res.json(bookings.map(b => ({
      booking_id: b._id.toString(),
      customer_name: b.customer?.name || '',
      room_number: b.room?.room_number || '',
      room_type: b.room?.type || '',
      check_in: b.check_in ? b.check_in.toISOString().slice(0,10) : '',
      check_out: b.check_out ? b.check_out.toISOString().slice(0,10) : '',
      total_amount: b.total_amount || 0,
      status: b.status
    })));
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch bookings' });
  }
});

/**
 * POST /
 * Create booking
 * Body: { customer_id, room_id, check_in, check_out, total_amount }
 */
router.post('/', async (req, res) => {
  try {
    const { customer_id, room_id, check_in, check_out, total_amount } = req.body;

    // Validate
    const room = await Room.findById(room_id);
    if (!room) return res.status(400).json({ error: 'Room not found' });

    // Basic availability check: block if not 'available'
    if (room.status !== 'available') {
      return res.status(400).json({ error: 'Room is not available' });
    }

    // Optionally check date overlaps (basic). For now we proceed and mark occupied at booking.
    const booking = new Booking({
      customer: customer_id,
      room: room_id,
      check_in: check_in ? new Date(check_in) : undefined,
      check_out: check_out ? new Date(check_out) : undefined,
      total_amount: total_amount || 0
    });
    await booking.save();

    // Mark room occupied (simple approach)
    room.status = 'occupied';
    await room.save();

    // Populate room for response
    await booking.populate('room').execPopulate?.() || await booking.populate('room');

    res.status(201).json({
      booking_id: booking._id.toString(),
      room_number: booking.room?.room_number || '',
      total_amount: booking.total_amount
    });
  } catch (err) {
    res.status(400).json({ error: err.message || 'Booking failed' });
  }
});

/**
 * PUT /:id/status
 * Body: { status }
 */
router.put('/:id/status', async (req, res) => {
  try {
    const { status } = req.body;
    const booking = await Booking.findById(req.params.id);
    if (!booking) return res.status(404).json({ error: 'Booking not found' });

    booking.status = status;
    await booking.save();

    // Keep room status synced: if checked_out -> available, if checked_in -> occupied
    if (status === 'checked_out') {
      await Room.findByIdAndUpdate(booking.room, { status: 'available' });
    } else if (status === 'checked_in') {
      await Room.findByIdAndUpdate(booking.room, { status: 'occupied' });
    } else if (status === 'cancelled') {
      // on cancel free room
      await Room.findByIdAndUpdate(booking.room, { status: 'available' });
    }

    res.json({ success: true });
  } catch (err) {
    res.status(400).json({ error: err.message || 'Status update failed' });
  }
});

module.exports = router;
