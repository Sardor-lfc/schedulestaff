export interface SmsLog {
  _id: string;
  phoneNumber: string;
  messageBody: string;
  direction: string;
  parsedCommand: string;
  parsedDate: string;
  parsedTimeStart: string;
  parsedTimeEnd: string;
  employeeName: string;
  status: string;
  responseMessage: string;
  errorDetails: string;
  createdAt: string;
}

export interface SmsStats {
  total: number;
  successful: number;
  failed: number;
  unknownNumber: number;
}

export interface LogsResponse {
  logs: SmsLog[];
  total: number;
  page: number;
  totalPages: number;
}
