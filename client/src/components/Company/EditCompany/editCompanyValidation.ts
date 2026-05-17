import { CompanyData, ValidationErrors } from './types';

const MAX_FILE_SIZE = 10 * 1024 * 1024;
const ALLOWED_IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/gif'];

export const validateCompanyForm = (data: CompanyData, files: FileList | null): ValidationErrors => {
  const errors: ValidationErrors = {};

  const name = data.companyName.trim();
  if (!name) errors.companyName = 'Company name is required';
  else if (name.length < 2) errors.companyName = 'Company name must be at least 2 characters';
  else if (name.length > 100) errors.companyName = 'Company name must be less than 100 characters';

  const city = data.companyCity.trim();
  if (!city) errors.companyCity = 'City is required';
  else if (city.length < 2) errors.companyCity = 'City must be at least 2 characters';

  const country = data.companyCountry.trim();
  if (!country) errors.companyCountry = 'Country is required';
  else if (country.length < 2) errors.companyCountry = 'Country must be at least 2 characters';

  const category = data.companyCategory.trim();
  if (!category) errors.companyCategory = 'Category is required';
  else if (category.length < 2) errors.companyCategory = 'Category must be at least 2 characters';

  if (!data.companyDate) errors.companyDate = 'Registration date is required';

  if (files && files[0]) {
    const file = files[0];
    if (file.size > MAX_FILE_SIZE) errors.file = 'File size must be less than 10MB';
    if (!ALLOWED_IMAGE_TYPES.includes(file.type)) errors.file = 'Only JPG, PNG, and GIF files are allowed';
  }

  return errors;
};
