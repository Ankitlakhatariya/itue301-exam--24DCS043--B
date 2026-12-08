const mongoose = require('mongoose');
const Doctor = require('../models/Doctor');
const { cache, CACHE_KEYS } = require('../utils/cache');

const getDoctors = async (req, res, next) => {
  try {
    const cachedDoctors = cache.get(CACHE_KEYS.DOCTORS_ALL);

    if (cachedDoctors) {
      res.set('X-Cache', 'HIT');
      return res.status(200).json({
        success: true,
        source: 'cache',
        count: cachedDoctors.length,
        doctors: cachedDoctors
      });
    }

    const doctors = await Doctor.find().sort({ name: 1 }).lean();
    cache.set(CACHE_KEYS.DOCTORS_ALL, doctors, 60);

    res.set('X-Cache', 'MISS');
    return res.status(200).json({
      success: true,
      source: 'database',
      count: doctors.length,
      doctors
    });
  } catch (err) {
    return next(err);
  }
};

const updateDoctorAvailability = async (req, res, next) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid doctor ID format'
      });
    }

    const updates = {};
    if (typeof req.body.isAvailable === 'boolean') {
      updates.isAvailable = req.body.isAvailable;
    }
    if (req.body.consultationFee !== undefined) {
      updates.consultationFee = req.body.consultationFee;
    }

    if (Object.keys(updates).length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Provide isAvailable (boolean) or consultationFee to update'
      });
    }

    const doctor = await Doctor.findByIdAndUpdate(id, updates, {
      new: true,
      runValidators: true
    });

    if (!doctor) {
      return res.status(404).json({
        success: false,
        message: 'Doctor not found'
      });
    }

    cache.del(CACHE_KEYS.DOCTORS_ALL);

    return res.status(200).json({
      success: true,
      message: 'Doctor updated and cache invalidated',
      doctor
    });
  } catch (err) {
    return next(err);
  }
};

module.exports = {
  getDoctors,
  updateDoctorAvailability
};
