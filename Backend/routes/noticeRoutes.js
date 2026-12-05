const express = require('express');
const Notice = require('../models/Notice');

const router = express.Router();

// Get all notices (Latest first)
router.get('/', async (req, res) => {
  try {
    const notices = await Notice.find().sort({ date: -1 });
    res.json(notices);
  } catch (error) {
    res.status(500).json({ message: 'Failed to fetch notices' });
  }
});

// Publish a new notice
router.post('/', async (req, res) => {
  try {
    const { title, fileUrl } = req.body;
    if (!title) {
      return res.status(400).json({ message: 'Notice title is required' });
    }
    const newNotice = await Notice.create({
      title,
      fileUrl: fileUrl || '#'
    });
    res.status(201).json(newNotice);
  } catch (error) {
    res.status(500).json({ message: 'Failed to publish notice' });
  }
});

// Delete a notice
router.delete('/:id', async (req, res) => {
  try {
    await Notice.findByIdAndDelete(req.params.id);
    res.json({ message: 'Notice deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Failed to delete notice' });
  }
});

module.exports = router;
