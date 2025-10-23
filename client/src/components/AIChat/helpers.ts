import { SAVED_EVENTS_KEY } from './constants';

// Grab existing events from localStorage, add the new one, then save it back
export const saveShiftToLocalStorage = (shiftEvent: any): void => {
  const savedEvents = JSON.parse(localStorage.getItem(SAVED_EVENTS_KEY) || '[]');
  savedEvents.push(shiftEvent);
  localStorage.setItem(SAVED_EVENTS_KEY, JSON.stringify(savedEvents));
};

// Returns true if the message contains our success phrase
export const isLeaveBookedMessage = (message: string): boolean => {
  return message.includes('Leave booked successfully');
};

// Same idea - look for the shift booking success message
export const isShiftBookedMessage = (message: string): boolean => {
  return message.includes('Shift booked successfully');
};
