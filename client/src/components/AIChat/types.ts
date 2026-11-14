// Each message has a role (who sent it) and content (what they said)
export interface Message {
  role: 'user' | 'assistant';
  content: string;
}

// The API response includes the message text and optionally a shift event
export interface ChatResponse {
  message: string;
  shiftEvent?: any;
}

// AIChat needs these callbacks to notify the parent when actions happen
export interface AIChatProps {
  onLeaveBooked: () => void;
  onShiftBooked?: (shiftEvent: any) => void;
}

// If something goes wrong, the API returns an error object
export interface ErrorResponse {
  error?: { code: string; message: string };
}
