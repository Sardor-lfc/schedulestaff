export interface Skill {
  _id?: string;
  name: string;
  level: 'Beginner' | 'Intermediate' | 'Advanced' | 'Expert';
  verified: boolean;
  dateAcquired?: Date;
}

export interface Certification {
  _id?: string;
  name: string;
  issuer: string;
  dateIssued: Date;
  expiryDate?: Date;
  certificateNumber?: string;
  verified: boolean;
}

export interface EmergencyContact {
  _id?: string;
  name: string;
  relationship: string;
  phone: string;
  email?: string;
  address?: string;
  isPrimary: boolean;
}

export interface PerformanceReview {
  _id?: string;
  reviewDate: Date;
  reviewer: string;
  overallRating: number;
  goals: string[];
  achievements: string[];
  areasForImprovement: string[];
  nextReviewDate?: Date;
}

export interface AvailabilityPreference {
  dayOfWeek: 'Monday' | 'Tuesday' | 'Wednesday' | 'Thursday' | 'Friday' | 'Saturday' | 'Sunday';
  startTime: string;
  endTime: string;
  available: boolean;
}

export interface EmployeeDocument {
  _id?: string;
  name: string;
  type: 'Contract' | 'ID Copy' | 'Resume' | 'Certificate' | 'Other';
  url: string;
  uploadDate: Date;
  expiryDate?: Date;
}

export interface Employee {
  _id: string;
  name: string;
  position: string;
  gender: string;
  email: string;
  picture?: string;
  company: string;

  // Contact Information
  phone?: string;
  address?: string;
  city?: string;
  state?: string;
  zipCode?: string;
  country?: string;

  // Employment Details
  employeeId?: string;
  department?: string;
  hireDate?: Date;
  employmentStatus: 'Active' | 'Inactive' | 'Terminated' | 'On Leave';
  workType: 'Full-time' | 'Part-time' | 'Contract' | 'Intern';
  salary?: number;
  hourlyRate?: number;

  // Skills and Certifications
  skills?: Skill[];
  certifications?: Certification[];

  // Emergency Contacts
  emergencyContacts?: EmergencyContact[];

  // Performance and Reviews
  performanceReviews?: PerformanceReview[];
  currentRating?: number;

  // Availability
  availabilityPreferences?: AvailabilityPreference[];
  isAvailable?: boolean;

  // Documents
  documents?: EmployeeDocument[];

  // set once this employee has been given their own login (accepted an invite)
  linkedUserId?: string | null;

  // Metadata
  createdAt?: Date;
  updatedAt?: Date;
  notes?: string;
} 