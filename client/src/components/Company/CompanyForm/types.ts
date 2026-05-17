export interface CompanyFormData {
  companyName: string;
  companyCity: string;
  companyCountry: string;
  companyDate: string;
  companyCategory: string;
}

export interface ValidationErrors {
  companyName?: string;
  companyCity?: string;
  companyCountry?: string;
  companyCategory?: string;
  companyDate?: string;
  file?: string;
}
