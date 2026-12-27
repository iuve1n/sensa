export function notFound(req, res) {
  return res.status(404).json({ error: 'Route not found' });
}

export function errorHandler(err, req, res, next) {
  console.error(err);
  return res.status(err.status || 500).json({
    error: err.message || 'Internal server error',
  });
}
