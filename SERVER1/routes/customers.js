const express = require('express');
const router = express.Router();
const Customer = require('../models/Customer');

/**
 * POST /
 * Create or return existing customer by email (idempotent)
 * Body: { name, email, phone, city }
 * Response: { customer_id, name, email }
 */
router.post('/', async (req, res) => {
  try {
    const { name, email, phone, city } = req.body;
    let customer = null;
    if (email) {
      customer = await Customer.findOne({ email: String(email).toLowerCase().trim() });
    }
    if (!customer) {
      customer = new Customer({ name, email: email ? email.toLowerCase().trim() : undefined, phone, city });
      await customer.save();
    }
    res.json({ customer_id: customer._id.toString(), name: customer.name, email: customer.email });
  } catch (err) {
    res.status(400).json({ error: err.message || 'Customer create failed' });
  }
});

module.exports = router;
