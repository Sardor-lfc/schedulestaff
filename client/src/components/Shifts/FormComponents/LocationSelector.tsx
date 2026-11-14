import React from 'react';
import { MapPin } from 'lucide-react';
import { useCompanies } from '../../Company/queries';

interface Props {
  company: string;
  value: string | null | undefined;
  onChange: (locationId: string) => void;
  disabled?: boolean;
}

// more than one pin, since there is nothing to choose between before that.
const LocationSelector: React.FC<Props> = ({ company, value, onChange, disabled }) => {
  const { data: companies = [] } = useCompanies();

  const match = companies.find((c) => c.companyName.toLowerCase() === (company || '').toLowerCase());
  const locations = match?.locations || [];

  if (locations.length < 2) return null;

  return (
    <div className="space-y-3">
      <label className="block text-sm font-semibold text-gray-900 dark:text-white tracking-tight">
        Location
      </label>
      <div className="relative">
        <MapPin className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
        <select
          value={value || ''}
          onChange={(e) => onChange(e.target.value)}
          disabled={disabled}
          className="w-full pl-11 pr-5 py-4 bg-gray-50/50 dark:bg-gray-900/50 border border-gray-200/50 dark:border-gray-700/50 rounded-xl focus:outline-none focus:ring-2 focus:ring-black/20 dark:focus:ring-blue-400/20 text-sm font-medium appearance-none text-gray-900 dark:text-white disabled:opacity-60"
        >
          <option value="">{locations[0].name} (first site)</option>
          {locations.map((loc) => (
            <option key={loc._id} value={loc._id}>
              {loc.name}{loc.address ? ` · ${loc.address}` : ''}
            </option>
          ))}
        </select>
      </div>
    </div>
  );
};

export default LocationSelector;
