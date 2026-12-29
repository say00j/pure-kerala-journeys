import { ZodError } from 'zod';

export function notFound(_req, res) {
  res.status(404).json({ message: 'Not found' });
}

export function errorHandler(err, _req, res, _next) {
  if (err instanceof ZodError) {
    const errors = {};
    for (const i of err.issues) errors[i.path.join('.') || '_'] ??= i.message;
    return res.status(400).json({ message: 'Please check the highlighted fields.', errors });
  }
  if (err.name === 'ValidationError' && err.errors) {
    const errors = {};
    for (const [k, v] of Object.entries(err.errors)) errors[k] = v.message;
    return res.status(400).json({ message: 'Validation failed.', errors });
  }
  if (err.name === 'CastError') return res.status(400).json({ message: 'Invalid value for ' + err.path });
  if (err.code === 11000) return res.status(409).json({ message: 'That record already exists.' });
  if (err.type === 'entity.parse.failed') return res.status(400).json({ message: 'Malformed JSON body.' });
  if (err.type === 'entity.too.large') return res.status(413).json({ message: 'Request body too large.' });
  if (err.status && err.status < 500) return res.status(err.status).json({ message: err.message });
  console.error('[error]', err);
  res.status(500).json({ message: 'Something went wrong on our side. Please try again.' });
}
