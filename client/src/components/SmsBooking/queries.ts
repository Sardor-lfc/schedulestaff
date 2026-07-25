import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { apiGet } from '../../utils/api';
import { queryKeys } from '../../lib/reactQuery';
import { LogsResponse, SmsStats } from './types';

export const useSmsLogs = (page: number) =>
  useQuery({
    queryKey: queryKeys.sms.logs(page),
    queryFn: (): Promise<LogsResponse> => apiGet(`/sms/logs?page=${page}&limit=20`),
    // keep the old page on screen while the next one loads
    placeholderData: keepPreviousData,
    staleTime: 60 * 1000
  });

export const useSmsStats = () =>
  useQuery({
    queryKey: queryKeys.sms.stats,
    queryFn: (): Promise<SmsStats> => apiGet('/sms/stats'),
    staleTime: 60 * 1000
  });

// only changes when someone edits env vars, so cache it for the session
export const useTwilioStatus = () =>
  useQuery({
    queryKey: queryKeys.sms.configStatus,
    queryFn: (): Promise<{ configured: boolean }> => apiGet('/sms/config-status'),
    staleTime: Infinity
  });
