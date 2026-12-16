import { Request, Response, NextFunction } from 'express';
import * as dashboardService from '../services/dashboard.service';
import { sendSuccess } from '../utils/apiResponse';

export async function getStats(req: Request, res: Response, next: NextFunction) {
  try {
    const stats = await dashboardService.getDashboardStats(req.user!.id, req.user!.role);
    sendSuccess(res, stats);
  } catch (err) {
    next(err);
  }
}