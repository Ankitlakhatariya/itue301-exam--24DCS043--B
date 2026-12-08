const errorHandler = (err, req, res, next) => {
  let statusCode = err.statusCode || 500;
  let message = err.message || 'Internal Server Error';

  if (err.name === 'ValidationError') {
    statusCode = 400;
    const messages = Object.values(err.errors).map((item) => item.message);
    message = messages.join(', ');
  } else if (err.code === 11000) {
    statusCode = 409;
    const duplicateFields = Object.keys(err.keyValue || {});
    message = duplicateFields.length
      ? `Duplicate value for ${duplicateFields.join(', ')}`
      : 'Duplicate resource conflict';
  } else if (err.name === 'CastError') {
    statusCode = 400;
    message = `Invalid ${err.path || 'identifier'} format`;
  } else if (err.name === 'JsonWebTokenError' || err.name === 'TokenExpiredError') {
    statusCode = 401;
    message = 'Invalid or expired authentication token';
  }

  if (statusCode === 500) {
    console.error('[ERROR]', err);
    if (process.env.NODE_ENV === 'production') {
      message = 'Internal Server Error';
    }
  }

  res.status(statusCode).json({
    success: false,
    message
  });
};

module.exports = errorHandler;
