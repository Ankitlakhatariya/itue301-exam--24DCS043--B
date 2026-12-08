const crypto = require('crypto');

const generateAppointmentNo = (dateObj = new Date()) => {
  const year = dateObj.getUTCFullYear();
  const month = String(dateObj.getUTCMonth() + 1).padStart(2, '0');
  const day = String(dateObj.getUTCDate()).padStart(2, '0');
  const randomSuffix = crypto.randomBytes(3).toString('hex').toUpperCase();
  return `MS-${year}${month}${day}-${randomSuffix}`;
};

module.exports = generateAppointmentNo;
