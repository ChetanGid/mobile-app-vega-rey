/**
 * Report endpoints. While env.mockApi is on (the default in development)
 * these serve from ./mockReports and make no network request.
 *
 * TODO: align paths and response shapes with the Node API.
 */
import { api } from './client';
import { env } from '@/config/env';
import * as mock from './mockReports';
import type { Report, ReportPeriod } from '@/types';

export function getReport(period: ReportPeriod): Promise<Report> {
  if (env.mockApi) return mock.getReport(period);
  return api.get<Report>(`/reports?period=${period}`);
}
