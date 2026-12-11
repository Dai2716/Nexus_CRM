import { Router } from 'express';
import { asyncHandler as ah } from '../../utils/errors.js';
import { getDashboardSummary } from './dashboard.service.js';

const r = Router();

// GET /api/dashboard/summary?from=YYYY-MM-DD&to=YYYY-MM-DD&counselorId=&courseId=&classStatus=
r.get('/summary', ah(async (req, res) => {
  res.json(await getDashboardSummary(req.user, req.query));
}));

export default r;
