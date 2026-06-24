import {
  saveShiftToLocalStorage,
  isLeaveBookedMessage,
  isShiftBookedMessage,
} from '../helpers';
import { SAVED_EVENTS_KEY } from '../constants';

describe('AIChat helpers', () => {
  // localStorage is shared between tests, so wipe it before each one runs.
  // Otherwise data saved in one test would leak into the next.
  beforeEach(() => {
    localStorage.clear();
  });

  // Test 1
  it('detects the "leave booked" success message', () => {
    expect(isLeaveBookedMessage('Leave booked successfully for Monday')).toBe(true);
    expect(isLeaveBookedMessage('Something else happened')).toBe(false);
  });

  // Test 2
  it('detects the "shift booked" success message', () => {
    expect(isShiftBookedMessage('Shift booked successfully')).toBe(true);
    expect(isShiftBookedMessage('Leave booked successfully')).toBe(false);
  });

  // Test 3
  // Starting from empty storage, saving one shift should leave exactly one item.
  it('saves a shift into empty localStorage', () => {
    saveShiftToLocalStorage({ id: 1, title: 'Morning shift' });

    const stored = JSON.parse(localStorage.getItem(SAVED_EVENTS_KEY) || '[]');
    expect(stored).toEqual([{ id: 1, title: 'Morning shift' }]);
  });

  // Test 4
  // Saving a second shift should append, not overwrite the first one.
  it('appends to shifts that are already saved', () => {
    saveShiftToLocalStorage({ id: 1, title: 'Morning shift' });
    saveShiftToLocalStorage({ id: 2, title: 'Evening shift' });

    const stored = JSON.parse(localStorage.getItem(SAVED_EVENTS_KEY) || '[]');
    expect(stored).toHaveLength(2);
    expect(stored[1]).toEqual({ id: 2, title: 'Evening shift' });
  });

  // Test 5
  it('stores shifts under the expected key', () => {
    saveShiftToLocalStorage({ id: 1 });
    expect(localStorage.getItem(SAVED_EVENTS_KEY)).not.toBeNull();
  });
});
