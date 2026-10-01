import { ZodError } from 'zod';

export const notFound = (_req, res) => res.status(404).json({ message: 'Route không tồn tại' });

export function errorHandler(err, _req, res, _next) {
  if (err instanceof ZodError) return res.status(400).json({ message: 'Dữ liệu không hợp lệ', details: err.flatten() });
  if (err.code === '23505') return res.status(409).json({ message: 'Dữ liệu đã tồn tại' });
  if (err.code === '23503') return res.status(400).json({ message: 'Tham chiếu không hợp lệ' });
  const status = err.status || 500;
  if (status === 500) console.error(err);
  res.status(status).json({ message: status === 500 ? 'Lỗi hệ thống' : err.message, details: err.details });
}
