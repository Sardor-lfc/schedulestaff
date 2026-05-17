import { CompanyFormData, ValidationErrors } from './types';

const MAX_FILE_SIZE = 10 * 1024 * 1024;
const ALLOWED_IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/gif'];

export const validateCompanyForm = (data: CompanyFormData, files: FileList | null): ValidationErrors => {
  const errors: ValidationErrors = {};

  const name = data.companyName.trim();
  if (!name) errors.companyName = 'Company name is required';
  else if (name.length < 2) errors.companyName = 'Company name must be at least 2 characters';

  if (!data.companyCity.trim()) errors.companyCity = 'City is required';
  if (!data.companyCountry.trim()) errors.companyCountry = 'Country is required';
  if (!data.companyCategory.trim()) errors.companyCategory = 'Category is required';
  if (!data.companyDate) errors.companyDate = 'Registration date is required';

  if (files && files[0]) {
    const file = files[0];
    if (file.size > MAX_FILE_SIZE) errors.file = 'File size must be less than 10MB';
    if (!ALLOWED_IMAGE_TYPES.includes(file.type)) errors.file = 'Only JPG, PNG, and GIF files are allowed';
  }

  return errors;
};
