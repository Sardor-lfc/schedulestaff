export interface BulkShiftData {
  employee: string;
  company: string;
  email: string;
  date: string;
  startTime: string;
  endTime: string;
  priority: 'low' | 'medium' | 'high';
  notes?: string;
  templateId?: number | string;
}

export interface DateRange {
  startDate: string;
  endDate: string;
}
