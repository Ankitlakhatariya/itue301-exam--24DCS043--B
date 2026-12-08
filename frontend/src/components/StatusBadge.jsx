const STATUS_LABELS = {
  booked: 'Booked',
  'checked-in': 'Checked-In',
  'in-consultation': 'In Consultation',
  completed: 'Completed',
  cancelled: 'Cancelled'
};

const StatusBadge = ({ status }) => {
  const normalized = status || 'booked';
  const label = STATUS_LABELS[normalized] || normalized;

  return <span className={`status-badge status-${normalized}`}>{label}</span>;
};

export default StatusBadge;
