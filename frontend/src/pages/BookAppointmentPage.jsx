import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import DoctorCard from '../components/DoctorCard';
import LoadingSpinner from '../components/LoadingSpinner';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api/v1';

const ALLOWED_SLOTS = [
  '09:00',
  '09:30',
  '10:00',
  '10:30',
  '11:00',
  '11:30',
  '12:00',
  '12:30'
];

const getTodayISO = () => {
  const now = new Date();
  const yyyy = now.getFullYear();
  const mm = String(now.getMonth() + 1).padStart(2, '0');
  const dd = String(now.getDate()).padStart(2, '0');
  return `${yyyy}-${mm}-${dd}`;
};

const BookAppointmentPage = () => {
  const { user, token, logout } = useAuth();
  const navigate = useNavigate();

  const [doctors, setDoctors] = useState([]);
  const [doctorsLoading, setDoctorsLoading] = useState(true);
  const [doctorsError, setDoctorsError] = useState('');

  const [doctor, setDoctor] = useState('');
  const [date, setDate] = useState(getTodayISO());
  const [timeSlot, setTimeSlot] = useState('09:00');
  const [visitType, setVisitType] = useState('in-person');

  const [submitting, setSubmitting] = useState(false);
  const [bookingError, setBookingError] = useState('');
  const [confirmation, setConfirmation] = useState(null);

  useEffect(() => {
    let isMounted = true;

    const fetchDoctors = async () => {
      setDoctorsLoading(true);
      setDoctorsError('');
      try {
        const res = await fetch(`${API_URL}/doctors`, {
          headers: {
            Authorization: `Bearer ${token}`
          }
        });
        const data = await res.json();
        if (!res.ok) {
          throw new Error(data.message || 'Failed to load doctors.');
        }

        if (isMounted) {
          const list = data.doctors || [];
          setDoctors(list);
          const firstAvailable = list.find((d) => d.isAvailable) || list[0];
          if (firstAvailable) {
            setDoctor(firstAvailable._id);
          }
        }
      } catch (err) {
        if (isMounted) {
          setDoctorsError(err.message || 'Unable to load doctors.');
        }
      } finally {
        if (isMounted) {
          setDoctorsLoading(false);
        }
      }
    };

    fetchDoctors();
    return () => {
      isMounted = false;
    };
  }, [token]);

  const selectedDoctorObj = doctors.find((d) => d._id === doctor) || null;

  // Derived directly during rendering; never stored in separate state.
  const payableFee = selectedDoctorObj
    ? visitType === 'video'
      ? Math.round(selectedDoctorObj.consultationFee * 0.8)
      : selectedDoctorObj.consultationFee
    : 0;

  const handleBookSubmit = async (e) => {
    e.preventDefault();
    setBookingError('');
    setConfirmation(null);

    if (!doctor) {
      setBookingError('Please select a doctor.');
      return;
    }

    if (!date) {
      setBookingError('Please select an appointment date.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch(`${API_URL}/appointments`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          doctorId: doctor,
          date,
          timeSlot,
          visitType
        })
      });

      if (res.status === 401) {
        logout();
        navigate('/', { replace: true });
        return;
      }

      const data = await res.json();
      if (!res.ok) {
        setBookingError(data.message || 'Could not book appointment.');
        return;
      }

      setConfirmation(data.appointment);
    } catch {
      setBookingError('Network error while booking appointment. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main className="page-container">
      <section className="welcome-banner">
        <div>
          <h1>Welcome, {user?.name || 'Patient'}</h1>
          <p>
            Select a specialist below, choose an open time slot, and confirm your
            consultation in seconds.
          </p>
        </div>
        <Link to="/my-appointments" className="btn btn-secondary">
          View My Appointments
        </Link>
      </section>

      <div className="booking-grid">
        <section>
          <div className="page-header" style={{ marginBottom: '1rem' }}>
            <div>
              <h2 style={{ fontSize: '1.25rem' }}>Available Clinic Specialists</h2>
              <p className="page-subtitle">
                Click a doctor card to pre-select them for your appointment
              </p>
            </div>
          </div>

          {doctorsLoading && <LoadingSpinner message="Loading clinic doctors..." />}

          {doctorsError && (
            <div className="alert alert-error" role="alert">
              {doctorsError}
            </div>
          )}

          {!doctorsLoading && !doctorsError && (
            <div className="doctors-grid">
              {doctors.map((doc) => (
                <DoctorCard
                  key={doc._id}
                  doctor={doc}
                  isSelected={doctor === doc._id}
                  onSelect={(selected) => {
                    setDoctor(selected._id);
                    setBookingError('');
                  }}
                />
              ))}
            </div>
          )}
        </section>

        <section className="card">
          <h2 style={{ fontSize: '1.25rem', marginBottom: '0.25rem' }}>
            Book an Appointment
          </h2>
          <p className="page-subtitle" style={{ marginBottom: '1.25rem' }}>
            Video consultations automatically receive a 20% fee discount.
          </p>

          {bookingError && (
            <div className="alert alert-error" role="alert">
              {bookingError}
            </div>
          )}

          {confirmation && (
            <div className="alert alert-success" role="status">
              <strong>Appointment Confirmed!</strong>
              <div style={{ marginTop: '0.35rem' }}>
                Appointment No: <strong>{confirmation.appointmentNo}</strong>
              </div>
              <div>
                Doctor: {confirmation.doctorId?.name || selectedDoctorObj?.name} | Slot:{' '}
                {confirmation.timeSlot} | Payable Fee: ₹{confirmation.fee}
              </div>
            </div>
          )}

          <form onSubmit={handleBookSubmit}>
            <div className="form-group">
              <label className="form-label" htmlFor="doctorSelect">
                Select Doctor
              </label>
              <select
                id="doctorSelect"
                className="form-control"
                value={doctor}
                onChange={(e) => setDoctor(e.target.value)}
              >
                {doctors.map((doc) => (
                  <option key={doc._id} value={doc._id}>
                    {doc.name} — {doc.specialization} (
                    {doc.isAvailable ? `₹${doc.consultationFee}` : 'Unavailable'})
                  </option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="appointmentDate">
                Consultation Date
              </label>
              <input
                id="appointmentDate"
                type="date"
                className="form-control"
                min={getTodayISO()}
                value={date}
                onChange={(e) => setDate(e.target.value)}
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label">Select Time Slot</label>
              <div className="slot-grid">
                {ALLOWED_SLOTS.map((slot) => (
                  <button
                    key={slot}
                    type="button"
                    className={`slot-btn ${timeSlot === slot ? 'active' : ''}`}
                    onClick={() => setTimeSlot(slot)}
                  >
                    {slot}
                  </button>
                ))}
              </div>
            </div>

            <div className="form-group">
              <label className="form-label">Visit Type</label>
              <div className="visit-type-group">
                <button
                  type="button"
                  className={`visit-type-btn ${
                    visitType === 'in-person' ? 'active' : ''
                  }`}
                  onClick={() => setVisitType('in-person')}
                >
                  <strong>In-Person</strong>
                  <span>Standard clinic visit</span>
                </button>
                <button
                  type="button"
                  className={`visit-type-btn ${visitType === 'video' ? 'active' : ''}`}
                  onClick={() => setVisitType('video')}
                >
                  <strong>Video</strong>
                  <span>20% off consultation fee</span>
                </button>
              </div>
            </div>

            <div className="fee-summary-box">
              <div>
                <div style={{ fontSize: '0.82rem', color: 'var(--secondary)' }}>
                  Payable Consultation Fee
                </div>
                <div style={{ fontSize: '0.78rem', color: 'var(--secondary)' }}>
                  {visitType === 'video' ? '20% video discount applied' : 'Standard in-person rate'}
                </div>
              </div>
              <div className="fee-amount">₹{payableFee}</div>
            </div>

            <button
              type="submit"
              className="btn btn-primary btn-full"
              disabled={submitting || doctorsLoading}
              style={{ padding: '0.75rem' }}
            >
              {submitting ? 'Confirming Booking...' : 'Confirm Appointment'}
            </button>
          </form>
        </section>
      </div>
    </main>
  );
};

export default BookAppointmentPage;
