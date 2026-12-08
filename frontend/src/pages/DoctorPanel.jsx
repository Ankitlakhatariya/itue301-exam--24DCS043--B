import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import StatusBadge from '../components/StatusBadge';
import LoadingSpinner from '../components/LoadingSpinner';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api/v1';

const NEXT_STATUS_ACTION = {
  booked: { next: 'checked-in', label: 'Check In' },
  'checked-in': { next: 'in-consultation', label: 'Start Consultation' },
  'in-consultation': { next: 'completed', label: 'Complete Visit' }
};

const formatDateDDMMYYYY = (dateValue) => {
  const d = new Date(dateValue);
  if (Number.isNaN(d.getTime())) {
    return String(dateValue);
  }
  const day = String(d.getUTCDate()).padStart(2, '0');
  const month = String(d.getUTCMonth() + 1).padStart(2, '0');
  const year = d.getUTCFullYear();
  return `${day}/${month}/${year}`;
};

const DoctorPanel = () => {
  const { user, token, logout } = useAuth();
  const navigate = useNavigate();

  const [appointments, setAppointments] = useState([]);
  const [doctorProfile, setDoctorProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [statusMessage, setStatusMessage] = useState('');
  const [updatingId, setUpdatingId] = useState('');

  useEffect(() => {
    let isMounted = true;

    const loadDoctorDashboard = async () => {
      setLoading(true);
      setError('');
      try {
        const [apptRes, docRes] = await Promise.all([
          fetch(`${API_URL}/appointments/my`, {
            headers: { Authorization: `Bearer ${token}` }
          }),
          fetch(`${API_URL}/doctors`, {
            headers: { Authorization: `Bearer ${token}` }
          })
        ]);

        if (apptRes.status === 401) {
          logout();
          navigate('/', { replace: true });
          return;
        }

        if (!apptRes.ok) {
          throw new Error('Failed to load assigned appointments.');
        }

        const apptData = await apptRes.json();
        const docData = docRes.ok ? await docRes.json() : { doctors: [] };

        if (isMounted) {
          setAppointments(apptData.appointments || []);
          const matched = (docData.doctors || []).find(
            (d) => d.name.toLowerCase() === (user?.name || '').toLowerCase()
          );
          if (matched) {
            setDoctorProfile(matched);
          }
        }
      } catch (err) {
        if (isMounted) {
          setError(err.message || 'Unable to load doctor dashboard.');
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    loadDoctorDashboard();
    return () => {
      isMounted = false;
    };
  }, [token, user, logout, navigate]);

  const handleStatusAdvance = async (appointmentId, nextStatus) => {
    setError('');
    setStatusMessage('');
    setUpdatingId(appointmentId);

    try {
      const res = await fetch(`${API_URL}/appointments/${appointmentId}/status`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ status: nextStatus })
      });

      if (res.status === 401) {
        logout();
        navigate('/', { replace: true });
        return;
      }

      const data = await res.json();
      if (!res.ok) {
        setError(data.message || 'Could not update appointment status.');
        return;
      }

      setAppointments((prev) =>
        prev.map((item) => (item._id === appointmentId ? data.appointment : item))
      );
      setStatusMessage(data.message || `Status updated to ${nextStatus}`);
    } catch {
      setError('Network error updating appointment status.');
    } finally {
      setUpdatingId('');
    }
  };

  const handleToggleAvailability = async () => {
    if (!doctorProfile) return;
    setError('');
    setStatusMessage('');

    try {
      const res = await fetch(`${API_URL}/doctors/${doctorProfile._id}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ isAvailable: !doctorProfile.isAvailable })
      });

      const data = await res.json();
      if (!res.ok) {
        setError(data.message || 'Unable to update availability.');
        return;
      }

      setDoctorProfile(data.doctor);
      setStatusMessage(
        `Clinic availability set to ${
          data.doctor.isAvailable ? 'Available' : 'Unavailable'
        } (doctor cache invalidated).`
      );
    } catch {
      setError('Failed to update clinic availability.');
    }
  };

  return (
    <main className="page-container">
      <div className="page-header">
        <div>
          <h1 className="page-title">Doctor Consultation Panel</h1>
          <p className="page-subtitle">
            Manage assigned patient visits and advance consultations through the clinic
            workflow.
          </p>
        </div>

        {doctorProfile && (
          <button
            type="button"
            className={`btn ${
              doctorProfile.isAvailable ? 'btn-teal' : 'btn-secondary'
            }`}
            onClick={handleToggleAvailability}
          >
            {doctorProfile.isAvailable
              ? 'Status: Available (Click to Pause)'
              : 'Status: Unavailable (Click to Resume)'}
          </button>
        )}
      </div>

      <section className="stats-grid">
        <div className="stat-card">
          <div className="stat-label">Assigned Appointments</div>
          <div className="stat-value">{appointments.length}</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Waiting / Checked-In</div>
          <div className="stat-value" style={{ color: 'var(--teal)' }}>
            {
              appointments.filter(
                (a) => a.status === 'booked' || a.status === 'checked-in'
              ).length
            }
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-label">In Consultation</div>
          <div className="stat-value" style={{ color: 'var(--warning)' }}>
            {appointments.filter((a) => a.status === 'in-consultation').length}
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Completed</div>
          <div className="stat-value" style={{ color: 'var(--success)' }}>
            {appointments.filter((a) => a.status === 'completed').length}
          </div>
        </div>
      </section>

      {error && (
        <div className="alert alert-error" role="alert">
          {error}
        </div>
      )}

      {statusMessage && (
        <div className="alert alert-success" role="status">
          {statusMessage}
        </div>
      )}

      {loading ? (
        <LoadingSpinner message="Loading assigned patient visits..." />
      ) : appointments.length === 0 ? (
        <div className="empty-state">
          <h3>No assigned appointments yet</h3>
          <p>Patient appointments will appear here as soon as bookings are created.</p>
        </div>
      ) : (
        <section className="card doctor-table-wrap">
          <table className="doctor-table">
            <thead>
              <tr>
                <th>Appointment No</th>
                <th>Patient Info</th>
                <th>Schedule</th>
                <th>Visit &amp; Fee</th>
                <th>Status</th>
                <th>Controls</th>
              </tr>
            </thead>
            <tbody>
              {appointments.map((appt) => {
                const action = NEXT_STATUS_ACTION[appt.status];
                return (
                  <tr key={appt._id}>
                    <td>
                      <span className="appointment-no">{appt.appointmentNo}</span>
                    </td>
                    <td>
                      <strong>{appt.patientId?.name || 'Patient'}</strong>
                      <div style={{ fontSize: '0.8rem', color: 'var(--secondary)' }}>
                        {appt.patientId?.phone || 'N/A'} | {appt.patientId?.email || ''}
                      </div>
                    </td>
                    <td>
                      <strong>{formatDateDDMMYYYY(appt.date)}</strong>
                      <div style={{ fontSize: '0.8rem', color: 'var(--secondary)' }}>
                        Slot: {appt.timeSlot}
                      </div>
                    </td>
                    <td>
                      <span style={{ textTransform: 'capitalize', fontWeight: 600 }}>
                        {appt.visitType}
                      </span>
                      {appt.visitType === 'video' && (
                        <span className="video-badge" style={{ marginLeft: '0.4rem' }}>
                          VIDEO
                        </span>
                      )}
                      <div style={{ fontSize: '0.8rem', color: 'var(--secondary)' }}>
                        ₹{appt.fee}
                      </div>
                    </td>
                    <td>
                      <StatusBadge status={appt.status} />
                    </td>
                    <td>
                      {action ? (
                        <button
                          type="button"
                          className="btn btn-primary"
                          disabled={updatingId === appt._id}
                          onClick={() => handleStatusAdvance(appt._id, action.next)}
                        >
                          {updatingId === appt._id ? 'Updating...' : action.label}
                        </button>
                      ) : (
                        <span style={{ fontSize: '0.82rem', color: 'var(--secondary)' }}>
                          No further actions
                        </span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </section>
      )}
    </main>
  );
};

export default DoctorPanel;
