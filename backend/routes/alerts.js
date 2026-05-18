const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const Alert = require('../models/Alert');

// Get all alerts
router.get('/', async (req, res) => {
  try {
    const alerts = await Alert.find().sort({ createdAt: -1 });
    res.json(alerts);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server Error');
  }
});

// Create an alert (Admin only ideally, but keeping it open for demo)
router.post('/', auth, async (req, res) => {
  const { title, type, severity, description, location } = req.body;
  
  try {
    const newAlert = new Alert({
      title, type, severity, description, location,
      createdBy: req.user.id
    });
    
    const alert = await newAlert.save();
    
    // Emit new alert to all connected clients
    const io = req.app.get('io');
    io.emit('new_alert', alert);

    res.json(alert);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server Error');
  }
});

// Resolve an alert
router.put('/:id', auth, async (req, res) => {
  try {
    let alert = await Alert.findById(req.params.id);
    if (!alert) return res.status(404).json({ message: 'Alert not found' });
    
    alert.status = 'Resolved';
    await alert.save();
    
    const io = req.app.get('io');
    io.emit('update_alert', alert);
    
    res.json(alert);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server Error');
  }
});

module.exports = router;
