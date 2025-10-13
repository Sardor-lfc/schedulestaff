import { Employee } from '../../../types/employee';

// Filter-related types
export interface EmployeeFilters {
  company: string;
  gender: string;
  role: string;
}

export interface FilterOptions {
  companies: string[];
  genders: string[];
  roles: string[];
}

// Component prop types
export interface EmployeeFormProps {
  open: boolean;
  onClose: () => void;
  employee: Employee | null;
  setEmployees: React.Dispatch<React.SetStateAction<Employee[]>>;
}

export interface EmployeeListProps {
  onOpenForm: (employee?: Employee) => void;
  onOpenProfile: (employee: Employee) => void;
}

export interface EmployeeCardProps {
  employee: Employee;
  actionLoading: string | null;
  onViewProfile: (employee: Employee) => void;
  onSchedule: (employee: Employee) => void;
  onEdit: (employee: Employee) => void;
  onDelete: (employeeId: string) => void;
}

export interface EmployeeProfileProps {
  employee: Employee;
  onEmployeeUpdate: (employee: Employee) => Promise<void>;
  onClose: () => void;
}

// Form section prop types
export interface BasicInfoSectionProps {
  formData: Employee;
  onFieldChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  onSelectChange: (field: keyof Employee, value: string) => void;
  availableCompanies: string[];
}

export interface ContactInfoSectionProps {
  formData: Employee;
  onFieldChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
}

export interface EmploymentDetailsSectionProps {
  formData: Employee;
  onFieldChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  onSelectChange: (field: keyof Employee, value: string) => void;
}

export interface FileUploadSectionProps {
  selectedFile: File | null;
  dragActive: boolean;
  onFileChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  onDrag: (e: React.DragEvent) => void;
  onDrop: (e: React.DragEvent) => void;
}

// Filter component props
export interface EmployeeFiltersProps {
  filters: EmployeeFilters;
  filterOptions: FilterOptions;
  employeeCount: number;
  uniqueCompaniesCount: number;
  sidebarOpen: boolean;
  onFilterChange: (e: React.ChangeEvent<HTMLSelectElement>) => void;
  onResetFilters: () => void;
  onCloseSidebar: () => void;
}

export interface EmployeeHeaderProps {
  employeeCount: number;
  onOpenSidebar: () => void;
  onAddEmployee: () => void;
}

export interface EmployeeGridProps {
  employees: Employee[];
  loading: boolean;
  actionLoading: string | null;
  onViewProfile: (employee: Employee) => void;
  onSchedule: (employee: Employee) => void;
  onEdit: (employee: Employee) => void;
  onDelete: (employeeId: string) => void;
  onAddEmployee: () => void;
}

// Modal props
export interface DeleteConfirmationModalProps {
  open: boolean;
  onClose: () => void;
  onConfirm: () => void;
  loading: boolean;
}

// Hook return types
export interface UseEmployeesReturn {
  employees: Employee[];
  setEmployees: React.Dispatch<React.SetStateAction<Employee[]>>;
  employeeCount: number;
  loading: boolean;
  filters: EmployeeFilters;
  setFilters: React.Dispatch<React.SetStateAction<EmployeeFilters>>;
  filterOptions: FilterOptions;
  availableCompanies: string[];
  getAllEmployees: () => Promise<void>;
  deleteEmployee: (employeeId: string) => Promise<boolean>;
}

// API response types
export interface CompanyResponse {
  companyName: string;
  [key: string]: any;
}

export type EmployeeFormMode = 'create' | 'edit';
