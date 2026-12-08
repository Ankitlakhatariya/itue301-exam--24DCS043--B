const requestLogger = (req, res, next) => {
  const start = process.hrtime.bigint();

  res.on('finish', () => {
    const end = process.hrtime.bigint();
    const durationMs = Number(end - start) / 1e6;
    const timestamp = new Date().toISOString();
    console.log(
      `[HTTP] ${timestamp} | ${req.method} ${req.originalUrl} | ${res.statusCode} | ${durationMs.toFixed(2)} ms`
    );
  });

  next();
};

module.exports = requestLogger;
