require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcrypt');
const connectDB = require('../config/db');
const Doctor = require('../models/Doctor');
const User = require('../models/User');

const SEED_DOCTORS = [
  {
    name: 'Dr. Aarav Sharma',
    specialization: 'Cardiology',
    consultationFee: 800,
    isAvailable: true
  },
  {
    name: 'Dr. Priya Patel',
    specialization: 'Dermatology',
    consultationFee: 600,
    isAvailable: true
  },
  {
    name: 'Dr. Rohan Mehta',
    specialization: 'Orthopedics',
    consultationFee: 750,
    isAvailable: true
  },
  {
    name: 'Dr. Neha Desai',
    specialization: 'Pediatrics',
    consultationFee: 500,
    isAvailable: false
  }
];

const seedDatabase = async () => {
  await connectDB();

  for (const doc of SEED_DOCTORS) {
    await Doctor.findOneAndUpdate(
      { name: doc.name },
      { $setOnInsert: doc },
      { upsert: true, new: true }
    );
  }

  const doctorPassword = await bcrypt.hash('Doctor@123', 10);
  await User.findOneAndUpdate(
    { email: 'doctor@medislot.com' },
    {
      $setOnInsert: {
        name: 'Dr. Aarav Sharma',
        email: 'doctor@medislot.com',
        password: doctorPassword,
        phone: '9876543210',
        role: 'doctor'
      }
    },
    { upsert: true, new: true }
  );

  const patientPassword = await bcrypt.hash('Patient@123', 10);
  await User.findOneAndUpdate(
    { email: 'patient@medislot.com' },
    {
      $setOnInsert: {
        name: 'Ankit Lakhatariya',
        email: 'patient@medislot.com',
        password: patientPassword,
        phone: '9876501234',
        role: 'patient'
      }
    },
    { upsert: true, new: true }
  );

  const doctors = await Doctor.find().sort({ name: 1 });
  console.log(`[SEED] Seeded ${doctors.length} doctors (including unavailable doctor).`);
  console.log('[SEED] Demo Doctor Account: doctor@medislot.com / Doctor@123');
  console.log('[SEED] Demo Patient Account: patient@medislot.com / Patient@123');
  await mongoose.connection.close();
};

seedDatabase().catch((err) => {
  console.error('[SEED] Failed:', err.message);
  process.exit(1);
});
