/** Aggregated time for a reporting period. */
import { useQuery } from '@tanstack/react-query';
import * as reportsApi from '@/api/reports';
import type { Report, ReportPeriod } from '@/types';

export function useReport(period: ReportPeriod) {
  return useQuery<Report>({
    // The period is part of the key, so switching tabs serves the cached
    // answer instead of re-aggregating, and both stay warm.
    queryKey: ['reports', period],
    queryFn: () => reportsApi.getReport(period),
  });
}
