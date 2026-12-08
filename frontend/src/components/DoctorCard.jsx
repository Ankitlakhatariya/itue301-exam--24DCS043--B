const DoctorCard = ({ doctor, isSelected, onSelect }) => {
  return (
    <div
      className={`doctor-card ${isSelected ? 'selected' : ''} ${
        !doctor.isAvailable ? 'unavailable' : ''
      }`}
      onClick={() => onSelect(doctor)}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onSelect(doctor);
        }
      }}
    >
      <h3>{doctor.name}</h3>
      <div className="doctor-spec">{doctor.specialization}</div>

      <div className="doctor-meta">
        <span className="doctor-fee">₹{doctor.consultationFee}</span>
        <span
          className={`availability-pill ${
            doctor.isAvailable ? 'available' : 'unavailable'
          }`}
        >
          {doctor.isAvailable ? 'Available' : 'Unavailable'}
        </span>
      </div>
    </div>
  );
};

export default DoctorCard;
