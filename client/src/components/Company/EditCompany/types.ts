export interface ValidationErrors {
  companyName?: string;
  companyCity?: string;
  companyCountry?: string;
  companyCategory?: string;
  companyDate?: string;
  file?: string;
}

// the pin staff clock in against. empty lat/lng means it was never set.
export interface JobSite {
  address: string;
  lat: number | null;
  lng: number | null;
  radiusMeters: number;
}

export interface CompanyData {
  companyName: string;
  companyPhoto: string;
  companyCity: string;
  companyCountry: string;
  companyDate: string;
  companyCategory: string;
  jobSite?: JobSite | null;
}
