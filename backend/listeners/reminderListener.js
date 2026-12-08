const appointmentEvents = require('../events/appointmentEvents');

let isRegistered = false;

const formatReminderDate = (dateValue) => {
  const d = new Date(dateValue);
  if (Number.isNaN(d.getTime())) {
    return String(dateValue);
  }
  const day = String(d.getUTCDate()).padStart(2, '0');
  const month = String(d.getUTCMonth() + 1).padStart(2, '0');
  const year = d.getUTCFullYear();
  return `${day}/${month}/${year}`;
};

const registerReminderListener = () => {
  if (isRegistered) {
    return;
  }
  isRegistered = true;

  appointmentEvents.on('appointment-booked', (payload) => {
    try {
      const { appointmentNo, doctorName, date, timeSlot } = payload || {};
      const startTime = new Date().toISOString();
      console.log(
        `[REMINDER] start | ${startTime} | Appointment: ${appointmentNo} | Doctor: ${doctorName} | Slot: ${formatReminderDate(date)} ${timeSlot}`
      );

      setTimeout(() => {
        try {
          const doneTime = new Date().toISOString();
          console.log(
            `[REMINDER] done  | ${doneTime} | Simulated SMS reminder sent for ${appointmentNo} (${doctorName} at ${timeSlot})`
          );
        } catch (innerErr) {
          console.error('[REMINDER] error during async completion:', innerErr.message);
        }
      }, 2000);
    } catch (err) {
      console.error('[REMINDER] error in listener:', err.message);
    }
  });
};

module.exports = registerReminderListener;
