import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { queryKeys } from '../lib/reactQuery';
import { apiCall, apiGet, apiPut } from '../utils/api';

export interface OrgSettings {
  timezone: string;
  positions: string[];
  departments: string[];
}

export interface DashboardSettings {
  calendarView: 'month' | 'week' | 'day';
  preferences: {
    weekStartsOn: number;
    timeFormat: '12h' | '24h';
    defaultStartTime: string;
    defaultEndTime: string;
  };
  layout: {
    showSetupChecklist: boolean;
  };
  org: OrgSettings;
}

const EMPTY_ORG: OrgSettings = { timezone: '', positions: [], departments: [] };

// accounts made before the org section existed come back without it
function withDefaults(settings: DashboardSettings): DashboardSettings {
  return {
    ...settings,
    layout: { ...(settings.layout || {}), showSetupChecklist: settings.layout?.showSetupChecklist !== false },
    org: { ...EMPTY_ORG, ...(settings.org || {}) }
  };
}

// the account's settings. the calendar, the forms and the setup checklist all
// read from this one cache.
export const useDashboardSettings = () =>
  useQuery({
    queryKey: queryKeys.settings.dashboard,
    queryFn: async (): Promise<DashboardSettings> => withDefaults(await apiGet('/dashboard/settings'))
  });

// saves whole sections, e.g. { org: {...} } or { preferences: {...} }
export const useSaveSettings = () => {
  const client = useQueryClient();

  return useMutation({
    mutationFn: (sections: Partial<DashboardSettings>) => apiPut('/dashboard/settings', sections),
    onSuccess: (data: DashboardSettings) => {
      client.setQueryData(queryKeys.settings.dashboard, withDefaults(data));
    }
  });
};

// one dotted key, e.g. 'layout.showSetupChecklist'
export const usePatchSetting = () => {
  const client = useQueryClient();

  return useMutation({
    mutationFn: ({ key, value }: { key: string; value: unknown }) =>
      apiCall(`/dashboard/settings/${key}`, { method: 'PATCH', body: JSON.stringify({ value }) }),
    onSuccess: (data: DashboardSettings) => {
      client.setQueryData(queryKeys.settings.dashboard, withDefaults(data));
    }
  });
};
