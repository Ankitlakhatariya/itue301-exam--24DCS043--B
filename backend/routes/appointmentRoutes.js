const express = require('express');
const {
  bookAppointment,
  getMyAppointments,
  cancelAppointment,
  updateAppointmentStatus
} = require('../controllers/appointmentController');
const authGuard = require('../middleware/authGuard');
const authorize = require('../middleware/authorize');
const validateAppointment = require('../middleware/validateAppointment');

const router = express.Router();

router.post(
  '/',
  authGuard,
  authorize('patient', 'doctor', 'admin'),
  validateAppointment,
  bookAppointment
);
router.get('/my', authGuard, getMyAppointments);
router.patch('/:id/cancel', authGuard, cancelAppointment);
router.patch(
  '/:id/status',
  authGuard,
  authorize('doctor', 'admin'),
  updateAppointmentStatus
);

module.exports = router;
