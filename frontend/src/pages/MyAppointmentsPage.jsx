import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import AppointmentCard from '../components/AppointmentCard';
import LoadingSpinner from '../components/LoadingSpinner';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api/v1';

const STATUS_FILTER_OPTIONS = [
  'All',
  'booked',
  'checked-in',
  'in-consultation',
  'completed',
  'cancelled'
];

const VISIT_FILTER_OPTIONS = ['All', 'in-person', 'video'];

const MyAppointmentsPage = () => {
  const { token, logout } = useAuth();
  const navigate = useNavigate();

  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [actionError, setActionError] = useState('');

  const [statusFilter, setStatusFilter] = useState('All');
  const [visitTypeFilter, setVisitTypeFilter] = useState('All');

  useEffect(() => {
    let isMounted = true;

    const fetchMyAppointments = async () => {
      setLoading(true);
      setError('');
      try {
        const res = await fetch(`${API_URL}/appointments/my`, {
          headers: {
            Authorization: `Bearer ${token}`
          }
        });

        if (res.status === 401) {
          logout();
          navigate('/', { replace: true });
          return;
        }

        if (!res.ok) {
          throw new Error('Failed to load');
        }

        const data = await res.json();
        if (isMounted) {
          setAppointments(data.appointments || []);
        }
      } catch {
        if (isMounted) {
          setError('Unable to load your appointments. Please try again.');
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    fetchMyAppointments();
    return () => {
      isMounted = false;
    };
  }, [token, logout, navigate]);

  const handleCancel = async (appointmentNo) => {
    setActionError('');
    const target = appointments.find((item) => item.appointmentNo === appointmentNo);
    if (!target) {
      setActionError('Unable to locate the selected appointment.');
      return;
    }

    try {
      const res = await fetch(`${API_URL}/appointments/${target._id}/cancel`, {
        method: 'PATCH',
        headers: {
          Authorization: `Bearer ${token}`
        }
      });

      if (res.status === 401) {
        logout();
        navigate('/', { replace: true });
        return;
      }

      const data = await res.json();
      if (!res.ok) {
        setActionError(data.message || 'Failed to cancel appointment.');
        return;
      }

      setAppointments((prev) =>
        prev.map((item) => (item._id === target._id ? data.appointment : item))
      );
    } catch {
      setActionError('Unable to cancel appointment. Please try again.');
    }
  };

  // Combine both filters on already-fetched appointments without extra API calls.
  const filteredAppointments = appointments.filter((item) => {
    const matchesStatus = statusFilter === 'All' || item.status === statusFilter;
    const matchesVisitType =
      visitTypeFilter === 'All' || item.visitType === visitTypeFilter;
    return matchesStatus && matchesVisitType;
  });

  const bookedCount = appointments.filter((a) => a.status === 'booked').length;
  const completedCount = appointments.filter((a) => a.status === 'completed').length;

  return (
    <main className="page-container">
      <div className="page-header">
        <div>
          <h1 className="page-title">My Appointments</h1>
          <p className="page-subtitle">
            Track upcoming consultations, filter by status or visit mode, and manage
            bookings.
          </p>
        </div>
        <Link to="/book" className="btn btn-primary">
          + Book New Appointment
        </Link>
      </div>

      <section className="stats-grid">
        <div className="stat-card">
          <div className="stat-label">Total Appointments</div>
          <div className="stat-value">{appointments.length}</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Upcoming (Booked)</div>
          <div className="stat-value" style={{ color: 'var(--primary)' }}>
            {bookedCount}
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Completed Visits</div>
          <div className="stat-value" style={{ color: 'var(--success)' }}>
            {completedCount}
          </div>
        </div>
      </section>

      <section className="filter-bar" aria-label="Appointment Filters">
        <div className="filter-group">
          <label htmlFor="statusFilter">Status:</label>
          <select
            id="statusFilter"
            className="filter-select"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            {STATUS_FILTER_OPTIONS.map((opt) => (
              <option key={opt} value={opt}>
                {opt}
              </option>
            ))}
          </select>
        </div>

        <div className="filter-group">
          <label htmlFor="visitTypeFilter">Visit Type:</label>
          <select
            id="visitTypeFilter"
            className="filter-select"
            value={visitTypeFilter}
            onChange={(e) => setVisitTypeFilter(e.target.value)}
          >
            {VISIT_FILTER_OPTIONS.map((opt) => (
              <option key={opt} value={opt}>
                {opt}
              </option>
            ))}
          </select>
        </div>

        {(statusFilter !== 'All' || visitTypeFilter !== 'All') && (
          <button
            type="button"
            className="btn btn-secondary"
            onClick={() => {
              setStatusFilter('All');
              setVisitTypeFilter('All');
            }}
          >
            Reset Filters
          </button>
        )}
      </section>

      {actionError && (
        <div className="alert alert-error" role="alert">
          {actionError}
        </div>
      )}

      {loading && <LoadingSpinner message="Loading your appointments..." />}

      {!loading && error && (
        <div className="alert alert-error" role="alert">
          {error}
        </div>
      )}

      {!loading && !error && filteredAppointments.length === 0 && (
        <div className="empty-state">
          <h3>No appointments found</h3>
          <p style={{ marginBottom: '1rem' }}>
            {appointments.length === 0
              ? 'You have not booked any clinic appointments yet.'
              : 'No appointments match the selected filters.'}
          </p>
          <Link to="/book" className="btn btn-primary">
            Book an Appointment
          </Link>
        </div>
      )}

      {!loading && !error && filteredAppointments.length > 0 && (
        <section className="appointments-grid">
          {filteredAppointments.map((appt) => (
            <AppointmentCard
              key={appt._id}
              appointmentNo={appt.appointmentNo}
              doctorName={appt.doctorId?.name || 'Clinic Doctor'}
              date={appt.date}
              timeSlot={appt.timeSlot}
              visitType={appt.visitType}
              status={appt.status}
              fee={appt.fee}
              onCancel={handleCancel}
            />
          ))}
        </section>
      )}
    </main>
  );
};

export default MyAppointmentsPage;
