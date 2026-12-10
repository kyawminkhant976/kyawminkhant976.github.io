function notFound(req, res) {
  res.status(404).json({ message: `Route not found: ${req.method} ${req.originalUrl}` });
}

function errorHandler(err, req, res, next) {
  console.error(err);
  if (err.code === 'LIMIT_FILE_SIZE') return res.status(413).json({ message: 'Payment screenshot must be 5 MB or smaller.' });
  if (err.name === 'MulterError') return res.status(400).json({ message: err.message });
  if (err.message === 'Upload a JPG, PNG or WebP image.') return res.status(400).json({ message: err.message });
  if (err.name === 'ValidationError') {
    return res.status(400).json({ message: Object.values(err.errors).map(e => e.message).join(', ') });
  }
  if (err.code === 11000) return res.status(409).json({ message: 'That email or record already exists.' });
  const status = err.statusCode || 500;
  res.status(status).json({ message: status === 500 ? 'Server error. Please try again later.' : err.message });
}

module.exports = { notFound, errorHandler };
