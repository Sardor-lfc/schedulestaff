import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { apiDelete, apiGet, apiPost, apiPut } from '../../utils/api';
import { queryKeys } from '../../lib/reactQuery';

export interface MyShift {
  _id: string;
  title: string;
  time: string;
  timeEnd: string;
  date: string;
  company: string;
  position?: string;
  locationName?: string;
  status: string;
  confirmation?: 'pending' | 'confirmed' | 'declined';
  notes?: string;
}

export interface TeamShift {
  _id: string;
  employeeId: string | null;
  name: string;
  isOpen: boolean;
  date: string;
  time: string;
  timeEnd: string;
  company: string;
  position: string;
  locationName: string;
}

export interface TeamWeek {
  from: string;
  to: string;
  shifts: TeamShift[];
}

export interface JobSite {
  companyName: string;
  locationName?: string;
  address?: string;
  radiusMeters: number;
}

export interface TodayRow {
  shift: { _id: string; time: string; timeEnd: string; company: string; position?: string; locationName?: string };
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

export interface ShiftOffer {
  _id: string;
  kind: 'swap' | 'open';
  date: string;
  time: string;
  timeEnd: string;
  company: string;
  position: string;
  notes: string;
  tier: number;
  reasons: string[];
  expiresAt: string;
}

export interface AvailabilityDay {
  dayOfWeek: number;
  startTime: string;
  endTime: string;
  isAvailable: boolean;
}

export interface LeaveRequest {
  _id: string;
  startDate: string;
  endDate: string;
  type: string;
  description: string;
  status: 'pending' | 'approved' | 'rejected';
  rejectionReason?: string;
  createdAt: string;
}

export interface MyTimesheet {
  week: { start: string; end: string };
  totalHours: number;
  entries: TimesheetEntry[];
}

export interface MyProfile {
  id: string;
  name: string;
  email: string;
  position: string;
  department: string;
  company: string;
}

// the employee record behind this login, not the login itself
export const useMyProfile = () =>
  useQuery({
    queryKey: queryKeys.me.profile,
    queryFn: (): Promise<MyProfile> => apiGet('/me/profile'),
    staleTime: Infinity
  });

export const useMySchedule = () =>
  useQuery({
    queryKey: queryKeys.me.schedule,
    queryFn: async (): Promise<MyShift[]> => {
      const data = await apiGet('/me/schedule');
      return data.shifts || [];
    }
  });

// yes or no to one of my shifts. the schedule list re-reads so the pill updates.
export const useRespondToShift = () => {
  const client = useQueryClient();

  return useMutation({
    mutationFn: ({ id, answer }: { id: string; answer: 'confirm' | 'decline' }) =>
      apiPost(`/me/shifts/${id}/${answer}`, {}),
    onSuccess: () => {
      client.invalidateQueries({ queryKey: queryKeys.me.schedule });
    }
  });
};

// everyone's shifts for the week that holds `date`
export const useTeamSchedule = (date: string) =>
  useQuery({
    queryKey: queryKeys.me.team(date),
    queryFn: (): Promise<TeamWeek> => apiGet(`/me/team?date=${date}`)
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

export const useMyOffers = () =>
  useQuery({
    queryKey: queryKeys.me.offers,
    queryFn: async (): Promise<ShiftOffer[]> => {
      const data = await apiGet('/me/offers');
      return data.offers || [];
    },
    staleTime: 20 * 1000,
    refetchInterval: 60 * 1000
  });

export const useAnswerOffer = () => {
  const client = useQueryClient();

  return useMutation({
    mutationFn: ({ id, answer }: { id: string; answer: 'accept' | 'decline' }) =>
      apiPost(`/me/offers/${id}/${answer}`, {}),
    onSuccess: () => {
      client.invalidateQueries({ queryKey: queryKeys.me.offers });
      client.invalidateQueries({ queryKey: queryKeys.me.schedule });
      client.invalidateQueries({ queryKey: queryKeys.me.today });
    }
  });
};

export const useMyCalendarUrl = () =>
  useQuery({
    queryKey: queryKeys.me.calendar,
    queryFn: (): Promise<{ url: string }> => apiGet('/me/calendar'),
    staleTime: Infinity
  });

export const useRotateCalendarUrl = () => {
  const client = useQueryClient();

  return useMutation({
    mutationFn: (): Promise<{ url: string }> => apiPost('/me/calendar/rotate', {}),
    onSuccess: (data) => {
      client.setQueryData(queryKeys.me.calendar, { url: data.url });
    }
  });
};

export const useMyAvailability = () =>
  useQuery({
    queryKey: queryKeys.me.availability,
    queryFn: async (): Promise<AvailabilityDay[]> => {
      const data = await apiGet('/me/availability');
      return data.days || [];
    }
  });

export const useSaveMyAvailability = () => {
  const client = useQueryClient();

  return useMutation({
    mutationFn: (days: AvailabilityDay[]) => apiPut('/me/availability', { days }),
    onSuccess: (data) => {
      client.setQueryData(queryKeys.me.availability, data.days || []);
    }
  });
};

export const useMyLeave = () =>
  useQuery({
    queryKey: queryKeys.me.leave,
    queryFn: async (): Promise<LeaveRequest[]> => {
      const data = await apiGet('/me/leave');
      return data.requests || [];
    }
  });

export const useRequestLeave = () => {
  const client = useQueryClient();

  return useMutation({
    mutationFn: (request: { startDate: string; endDate: string; type: string; description: string }) =>
      apiPost('/me/leave', request),
    onSuccess: () => {
      client.invalidateQueries({ queryKey: queryKeys.me.leave });
    }
  });
};

export const useWithdrawLeave = () => {
  const client = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => apiDelete(`/me/leave/${id}`),
    onSuccess: () => {
      client.invalidateQueries({ queryKey: queryKeys.me.leave });
    }
  });
};
