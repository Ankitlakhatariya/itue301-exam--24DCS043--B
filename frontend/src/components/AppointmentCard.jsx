import StatusBadge from './StatusBadge';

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

const AppointmentCard = ({
  appointmentNo,
  doctorName,
  date,
  timeSlot,
  visitType,
  status,
  fee,
  onCancel
}) => {
  return (
    <article className="appointment-card">
      <div className="appointment-card-top">
        <div>
          <span className="appointment-no">{appointmentNo}</span>
          <h3 style={{ marginTop: '0.5rem', fontSize: '1.05rem' }}>{doctorName}</h3>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: '0.35rem' }}>
          <StatusBadge status={status} />
          {visitType === 'video' && <span className="video-badge">VIDEO</span>}
        </div>
      </div>

      <div className="appointment-details">
        <div className="detail-item">
          <span>Date</span>
          <strong>{formatDateDDMMYYYY(date)}</strong>
        </div>
        <div className="detail-item">
          <span>Time Slot</span>
          <strong>{timeSlot}</strong>
        </div>
        <div className="detail-item">
          <span>Visit Type</span>
          <strong style={{ textTransform: 'capitalize' }}>{visitType}</strong>
        </div>
        <div className="detail-item">
          <span>Consultation Fee</span>
          <strong>₹{fee}</strong>
        </div>
      </div>

      <div className="appointment-footer">
        <span style={{ fontSize: '0.8rem', color: 'var(--secondary)' }}>
          {status === 'booked' ? 'Slot reserved' : `Status: ${status}`}
        </span>
        {status === 'booked' && (
          <button
            type="button"
            className="btn btn-danger-outline"
            onClick={() => onCancel(appointmentNo)}
          >
            Cancel
          </button>
        )}
      </div>
    </article>
  );
};

export default AppointmentCard;
