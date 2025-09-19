import React, { useState } from 'react';
import { AvailabilityPreference } from '../../../../types/employee';
import { Clock, Calendar, Check, X } from 'lucide-react';
import { Button } from '../../../ui/button';

interface AvailabilityManagerProps {
  availabilityPreferences: AvailabilityPreference[];
  onAvailabilityChange: (preferences: AvailabilityPreference[]) => void;
  readOnly?: boolean;
}

const DAYS_OF_WEEK: AvailabilityPreference['dayOfWeek'][] = [
  'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'
];

export const AvailabilityManager: React.FC<AvailabilityManagerProps> = ({
  availabilityPreferences,
  onAvailabilityChange,
  readOnly = false
}) => {
  const [editMode, setEditMode] = useState(false);
  const [tempPreferences, setTempPreferences] = useState<AvailabilityPreference[]>(
    availabilityPreferences.length > 0
      ? availabilityPreferences
      : DAYS_OF_WEEK.map(day => ({
          dayOfWeek: day,
          startTime: '09:00',
          endTime: '17:00',
          available: true
        }))
  );

  const handleDayToggle = (dayOfWeek: AvailabilityPreference['dayOfWeek']) => {
    setTempPreferences(prev =>
      prev.map(pref =>
        pref.dayOfWeek === dayOfWeek
          ? { ...pref, available: !pref.available }
          : pref
      )
    );
  };

  const handleTimeChange = (
    dayOfWeek: AvailabilityPreference['dayOfWeek'],
    field: 'startTime' | 'endTime',
    value: string
  ) => {
    setTempPreferences(prev =>
      prev.map(pref =>
        pref.dayOfWeek === dayOfWeek
          ? { ...pref, [field]: value }
          : pref
      )
    );
  };

  const handleSave = () => {
    onAvailabilityChange(tempPreferences);
    setEditMode(false);
  };

  const handleCancel = () => {
    setTempPreferences(
      availabilityPreferences.length > 0
        ? availabilityPreferences
        : DAYS_OF_WEEK.map(day => ({
            dayOfWeek: day,
            startTime: '09:00',
            endTime: '17:00',
            available: true
          }))
    );
    setEditMode(false);
  };

  const formatTime = (time: string) => {
    const [hours, minutes] = time.split(':');
    const hour = parseInt(hours);
    const ampm = hour >= 12 ? 'PM' : 'AM';
    const displayHour = hour === 0 ? 12 : hour > 12 ? hour - 12 : hour;
    return `${displayHour}:${minutes} ${ampm}`;
  };

  const currentPreferences = editMode ? tempPreferences : availabilityPreferences;

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-medium text-gray-900 flex items-center">
          <Calendar className="w-5 h-5 mr-2" />
          Availability Preferences
        </h3>
        {!readOnly && (
          <div className="flex space-x-2">
            {editMode ? (
              <>
                <Button size="sm" variant="outline" onClick={handleCancel}>
                  Cancel
                </Button>
                <Button size="sm" onClick={handleSave}>
                  Save Changes
                </Button>
              </>
            ) : (
              <Button size="sm" variant="outline" onClick={() => setEditMode(true)}>
                Edit Availability
              </Button>
            )}
          </div>
        )}
      </div>

      <div className="bg-white border border-gray-200 rounded-lg overflow-hidden">
        <div className="grid grid-cols-4 gap-0 text-sm font-medium text-gray-500 bg-gray-50 border-b border-gray-200">
          <div className="p-3">Day</div>
          <div className="p-3">Available</div>
          <div className="p-3">Start Time</div>
          <div className="p-3">End Time</div>
        </div>

        {DAYS_OF_WEEK.map((day) => {
          const preference = currentPreferences.find(p => p.dayOfWeek === day) || {
            dayOfWeek: day,
            startTime: '09:00',
            endTime: '17:00',
            available: true
          };

          return (
            <div key={day} className="grid grid-cols-4 gap-0 border-b border-gray-100 last:border-b-0">
              <div className="p-3 font-medium text-gray-900">{day}</div>

              <div className="p-3">
                {editMode ? (
                  <button
                    onClick={() => handleDayToggle(day)}
                    className={`flex items-center justify-center w-8 h-8 rounded-full border-2 transition-colors ${
                      preference.available
                        ? 'bg-green-500 border-green-500 text-white'
                        : 'bg-white border-gray-300 text-gray-400'
                    }`}
                  >
                    {preference.available && <Check className="w-4 h-4" />}
                  </button>
                ) : (
                  <div className="flex items-center">
                    {preference.available ? (
                      <div className="flex items-center text-green-600">
                        <Check className="w-4 h-4 mr-1" />
                        <span className="text-sm">Available</span>
                      </div>
                    ) : (
                      <div className="flex items-center text-red-600">
                        <X className="w-4 h-4 mr-1" />
                        <span className="text-sm">Unavailable</span>
                      </div>
                    )}
                  </div>
                )}
              </div>

              <div className="p-3">
                {editMode && preference.available ? (
                  <input
                    type="time"
                    value={preference.startTime}
                    onChange={(e) => handleTimeChange(day, 'startTime', e.target.value)}
                    className="w-full px-2 py-1 text-sm border border-gray-200 rounded focus:outline-none focus:ring-1 focus:ring-gray-900"
                  />
                ) : (
                  <span className={`text-sm ${preference.available ? 'text-gray-900' : 'text-gray-400'}`}>
                    {preference.available ? formatTime(preference.startTime) : '-'}
                  </span>
                )}
              </div>

              <div className="p-3">
                {editMode && preference.available ? (
                  <input
                    type="time"
                    value={preference.endTime}
                    onChange={(e) => handleTimeChange(day, 'endTime', e.target.value)}
                    className="w-full px-2 py-1 text-sm border border-gray-200 rounded focus:outline-none focus:ring-1 focus:ring-gray-900"
                  />
                ) : (
                  <span className={`text-sm ${preference.available ? 'text-gray-900' : 'text-gray-400'}`}>
                    {preference.available ? formatTime(preference.endTime) : '-'}
                  </span>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {currentPreferences.length === 0 && (
        <div className="text-center py-8 text-gray-500">
          <Clock className="w-8 h-8 mx-auto mb-2 text-gray-300" />
          <p>No availability preferences set</p>
        </div>
      )}
    </div>
  );
};