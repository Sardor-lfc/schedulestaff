import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { apiGet, apiPost } from '../../utils/api';
import { queryKeys } from '../../lib/reactQuery';

export interface MyShift {
  _id: string;
  title: string;
  time: string;
  timeEnd: string;
  date: string;
  company: string;
  position?: string;
  status: string;
  notes?: string;
}

export interface JobSite {
  companyName: string;
  radiusMeters: number;
}

export interface TodayRow {
  shift: { _id: string; time: string; timeEnd: string; company: string; position?: string };
  jobSite: JobSite | null;
}

export interface Break {
  start: string;
  end: string | null;
  paid: boolean;
}

export interface OpenLog {
  _id: string;
  clockIn: string;
  breaks: Break[];
  jobSite: JobSite | null;
}

export interface Today {
  date: string;
  shifts: TodayRow[];
  openLog: OpenLog | null;
}

export interface TimesheetEntry {
  id: string;
  date: string;
  clockIn: string;
  clockOut: string | null;
  hours: number;
  approvalStatus: string;
  locked: boolean;
}

export interface MyTimesheet {
  week: { start: string; end: string };
  totalHours: number;
  entries: TimesheetEntry[];
}

export const useMySchedule = () =>
  useQuery({
    queryKey: queryKeys.me.schedule,
    queryFn: async (): Promise<MyShift[]> => {
      const data = await apiGet('/me/schedule');
      return data.shifts || [];
    }
  });

export const useMyToday = () =>
  useQuery({
    queryKey: queryKeys.me.today,
    queryFn: (): Promise<Today> => apiGet('/me/today'),
    // drives the clock in button, so it can't be minutes behind
    staleTime: 15 * 1000
  });

// week is a monday, empty means whatever week it is now
export const useMyTimesheet = (week: string) =>
  useQuery({
    queryKey: queryKeys.me.timesheet(week),
    queryFn: (): Promise<MyTimesheet> => apiGet(`/me/timesheet${week ? `?week=${week}` : ''}`)
  });

interface Punch {
  path: string;
  body: Record<string, unknown>;
}

// every punch changes the same snapshot. no guessing: the server checks your location.
export const usePunch = () => {
  const client = useQueryClient();

  return useMutation({
    mutationFn: ({ path, body }: Punch) => apiPost(`/me/${path}`, body),
    onSuccess: () => {
      client.invalidateQueries({ queryKey: queryKeys.me.today });
      client.invalidateQueries({ queryKey: queryKeys.me.allTimesheets });
    }
  });
};
