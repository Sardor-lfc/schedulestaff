import { Employee } from '../../../../types/employee';

// the fields we count toward a "complete" profile. required stuff like name
// and email is left out on purpose, it's always there so it tells you nothing.
type Check = { label: string; done: (e: Employee) => boolean };

const CHECKS: Check[] = [
  { label: 'Profile photo', done: (e) => !!e.picture },
  { label: 'Phone number', done: (e) => !!e.phone },
  { label: 'Gender', done: (e) => !!e.gender },
  { label: 'Address', done: (e) => !!e.address },
  { label: 'City', done: (e) => !!e.city },
  { label: 'Department', done: (e) => !!e.department },
  { label: 'Hire date', done: (e) => !!e.hireDate },
  { label: 'Pay (salary or hourly rate)', done: (e) => !!e.salary || !!e.hourlyRate },
  { label: 'At least one skill', done: (e) => (e.skills?.length || 0) > 0 },
  { label: 'A certification', done: (e) => (e.certifications?.length || 0) > 0 },
  { label: 'Emergency contact', done: (e) => (e.emergencyContacts?.length || 0) > 0 },
  { label: 'Weekly availability', done: (e) => (e.availabilityPreferences?.length || 0) > 0 },
];

export interface ProfileCompletion {
  percent: number;
  completed: number;
  total: number;
  missing: string[];
}

export function getProfileCompletion(employee: Employee): ProfileCompletion {
  const missing = CHECKS.filter((c) => !c.done(employee)).map((c) => c.label);
  const completed = CHECKS.length - missing.length;
  return {
    percent: Math.round((completed / CHECKS.length) * 100),
    completed,
    total: CHECKS.length,
    missing,
  };
}

// color the bar/badge by how far along they are
export function completionColor(percent: number): string {
  if (percent >= 80) return '#16a34a'; // green
  if (percent >= 50) return '#d97706'; // amber
  return '#dc2626'; // red
}
