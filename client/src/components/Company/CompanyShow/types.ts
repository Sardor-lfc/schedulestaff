export interface Company {
  _id: string;
  companyName: string;
  companyCity: string;
  companyCountry: string;
  companyRegisteredDate: string;
  companyCategory: string;
  companyPhoto?: string;
  companyDate?: string;
  locations?: { _id: string; name: string; address: string }[];
}
