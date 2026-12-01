export function notFound(_req, res) {
  res.status(404).json({ error: 'Ruta no encontrada' });
}

export function errorHandler(error, _req, res, _next) {
  const status = error.statusCode || (error.name === 'CastError' ? 400 : 500);
  if (status >= 500) console.error(error);
  res.status(status).json({
    error: error.isOperational || status < 500 ? error.message : 'Error interno del servidor'
  });
}
