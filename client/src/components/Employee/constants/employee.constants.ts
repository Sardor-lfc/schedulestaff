// employee status options
export const EMPLOYMENT_STATUS = {
  ACTIVE: 'Active',
  INACTIVE: 'Inactive',
  ON_LEAVE: 'On Leave',
  TERMINATED: 'Terminated'
} as const;

export const WORK_TYPE = {
  FULL_TIME: 'Full-time',
  PART_TIME: 'Part-time',
  CONTRACT: 'Contract',
  INTERN: 'Intern'
} as const;

export const GENDER_OPTIONS = {
  MALE: 'Male',
  FEMALE: 'Female',
  OTHER: 'Other'
} as const;

export const FILTER_ALL = 'All';

// blank form defaults
export const DEFAULT_EMPLOYEE_FORM_DATA = {
  _id: '',
  name: '',
  position: '',
  company: '',
  gender: '',
  email: '',
  picture: '',
  phone: '',
  address: '',
  city: '',
  state: '',
  zipCode: '',
  country: '',
  employeeId: '',
  department: '',
  hireDate: undefined,
  employmentStatus: EMPLOYMENT_STATUS.ACTIVE,
  workType: WORK_TYPE.FULL_TIME,
  salary: undefined,
  hourlyRate: undefined,
  skills: [],
  certifications: [],
  emergencyContacts: [],
  performanceReviews: [],
  currentRating: undefined,
  availabilityPreferences: [],
  isAvailable: true,
  documents: [],
  notes: ''
};

// debounce delay for filter requests (ms)
export const API_DEBOUNCE_DELAY = 300;
