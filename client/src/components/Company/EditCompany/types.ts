export interface ValidationErrors {
  companyName?: string;
  companyCity?: string;
  companyCountry?: string;
  companyCategory?: string;
  companyDate?: string;
  file?: string;
}

export interface CompanyData {
  companyName: string;
  companyPhoto: string;
  companyCity: string;
  companyCountry: string;
  companyDate: string;
  companyCategory: string;
}
