import React, { useContext } from 'react';
import { Briefcase } from 'lucide-react';
import GlobalContext from '../context/GlobalContext';

interface Props {
  value: string;
  onChange: (position: string) => void;
  disabled?: boolean;
}

// the role the shift needs. the list comes from organisation settings, but
const PositionSelector: React.FC<Props> = ({ value, onChange, disabled }) => {
  const { orgPositions } = useContext(GlobalContext);

  return (
    <div className="space-y-3">
      <label className="block text-sm font-semibold text-gray-900 dark:text-white tracking-tight">
        Position
      </label>
      <div className="relative">
        <Briefcase className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
        <input
          list="org-positions"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          disabled={disabled}
          placeholder={orgPositions.length ? 'Pick or type a role' : 'e.g. Barista'}
          className="w-full pl-11 pr-5 py-4 bg-gray-50/50 dark:bg-gray-900/50 border border-gray-200/50 dark:border-gray-700/50 rounded-xl focus:outline-none focus:ring-2 focus:ring-black/20 dark:focus:ring-blue-400/20 text-sm font-medium text-gray-900 dark:text-white disabled:opacity-60"
        />
        <datalist id="org-positions">
          {orgPositions.map((name) => (
            <option key={name} value={name} />
          ))}
        </datalist>
      </div>
    </div>
  );
};

export default PositionSelector;
