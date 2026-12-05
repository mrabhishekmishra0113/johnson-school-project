const express = require('express');
const Admission = require('../models/Admission');

const router = express.Router();

// 1. Submit new admission application
router.post('/', async (req, res) => {
  try {
    const { studentName, dob, grade, parentName, phone, email, prevSchool } = req.body;

    // Generate unique Registration ID (e.g., JS2026-101)
    const count = await Admission.countDocuments();
    const registrationId = `JS2026-${101 + count}`;

    const application = await Admission.create({
      registrationId,
      studentName,
      dob,
      grade,
      parentName,
      phone,
      email,
      prevSchool
    });

    res.status(201).json({
      message: 'Application submitted successfully',
      registrationId: application.registrationId
    });
  } catch (error) {
    res.status(400).json({ message: 'Error submitting application', error: error.message });
  }
});

// 2. Track application status by Registration ID
router.get('/track/:regId', async (req, res) => {
  try {
    const app = await Admission.findOne({ registrationId: req.params.regId.toUpperCase() });
    if (!app) {
      return res.status(404).json({ message: 'No application found with this Registration ID.' });
    }
    res.json({
      registrationId: app.registrationId,
      studentName: app.studentName,
      grade: app.grade,
      status: app.status
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error while tracking application' });
  }
});

// 3. Get all applications (For Admin Dashboard)
router.get('/', async (req, res) => {
  try {
    const applications = await Admission.find().sort({ appliedAt: -1 });
    res.json(applications);
  } catch (error) {
    res.status(500).json({ message: 'Failed to fetch applications' });
  }
});

// 4. Update application status (For Admin Dashboard)
router.put('/:id', async (req, res) => {
  try {
    const { status } = req.body;
    const updated = await Admission.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true }
    );
    res.json(updated);
  } catch (error) {
    res.status(500).json({ message: 'Failed to update status' });
  }
});

module.exports = router;
