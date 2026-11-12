import React, { useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { MapPin, Crosshair, Save, Plus, Trash2, Pencil, X } from 'lucide-react';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '../shared/ui/Card';
import { Input } from '../shared/ui/Input';
import { Button } from '../shared/ui/Button';
import { apiDelete, apiPost, apiPut } from '../../../utils/api';
import { getCurrentCoords } from '../../../utils/geolocation';
import { queryKeys } from '../../../lib/reactQuery';
import { Location } from './types';

interface Props {
  companyId: string;
  locations: Location[];
}

const DEFAULT_RADIUS = '150';

// kept as strings because they're text inputs, the server parses them
const emptyDraft = { name: '', address: '', lat: '', lng: '', radiusMeters: DEFAULT_RADIUS };

type Draft = typeof emptyDraft;

function toDraft(location: Location): Draft {
  return {
    name: location.name,
    address: location.address || '',
    lat: String(location.lat),
    lng: String(location.lng),
    radiusMeters: String(location.radiusMeters || DEFAULT_RADIUS)
  };
}

 
const LocationsPanel: React.FC<Props> = ({ companyId, locations }) => {
  const client = useQueryClient();
  const [editing, setEditing] = useState<string | 'new' | null>(null);
  const [draft, setDraft] = useState<Draft>(emptyDraft);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const set = (field: keyof Draft) => (e: React.ChangeEvent<HTMLInputElement>) => {
    setDraft((prev) => ({ ...prev, [field]: e.target.value }));
  };

  const refresh = () => {
    client.invalidateQueries({ queryKey: queryKeys.companies.all });
    client.invalidateQueries({ queryKey: queryKeys.companies.detail(companyId) });
  };

  const startNew = () => {
    setDraft(emptyDraft);
    setEditing('new');
    setError('');
  };

  const startEdit = (location: Location) => {
    setDraft(toDraft(location));
    setEditing(location._id);
    setError('');
  };

  const cancel = () => {
    setEditing(null);
    setError('');
  };

  // easiest way to pin a site: stand at it and press this
  const useMyLocation = async () => {
    setError('');
    try {
      const coords = await getCurrentCoords();
      setDraft((prev) => ({ ...prev, lat: coords.lat.toFixed(6), lng: coords.lng.toFixed(6) }));
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not read your location');
    }
  };

  const save = async () => {
    setError('');
    setSaving(true);
    try {
      if (editing === 'new') {
        await apiPost(`/companies/${companyId}/locations`, draft);
      } else {
        await apiPut(`/companies/${companyId}/locations/${editing}`, draft);
      }
      refresh();
      setEditing(null);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not save the location');
    } finally {
      setSaving(false);
    }
  };

  const remove = async (location: Location) => {
    if (!window.confirm(`Remove ${location.name}? Shifts there will fall back to the first site.`)) return;
    setError('');
    try {
      await apiDelete(`/companies/${companyId}/locations/${location._id}`);
      refresh();
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not remove the location');
    }
  };

  return (
    <Card className="mt-6">
      <CardHeader>
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="p-3 bg-green-50 dark:bg-green-900/20 rounded-xl">
              <MapPin className="w-6 h-6 text-green-600 dark:text-green-400" />
            </div>
            <div>
              <CardTitle className="text-xl font-semibold">Locations</CardTitle>
              <CardDescription>
                Staff have to be inside a site's radius to clock in or out there
              </CardDescription>
            </div>
          </div>
          {editing === null && (
            <Button type="button" onClick={startNew} className="flex items-center gap-2">
              <Plus className="w-4 h-4" />
              Add location
            </Button>
          )}
        </div>
      </CardHeader>

      <CardContent className="space-y-4 p-6">
        {locations.length === 0 && editing === null && (
          <p className="text-sm text-amber-700 dark:text-amber-400">
            No locations yet. Nobody can clock in for this company until one is pinned.
          </p>
        )}

        {locations.map((location, index) => (
          <div
            key={location._id}
            className="flex items-start justify-between gap-3 rounded-xl border border-gray-200 dark:border-gray-700 p-4"
          >
            <div className="min-w-0">
              <div className="font-semibold text-gray-900 dark:text-white">
                {location.name}
                {index === 0 && (
                  <span className="ml-2 text-xs font-medium text-gray-500 dark:text-gray-400">default</span>
                )}
              </div>
              <div className="text-sm text-gray-600 dark:text-gray-400 truncate">
                {location.address || `${location.lat}, ${location.lng}`}
              </div>
              <div className="text-xs text-gray-500 dark:text-gray-500">{location.radiusMeters}m radius</div>
            </div>
            <div className="flex gap-1 shrink-0">
              <Button type="button" variant="ghost" size="icon" onClick={() => startEdit(location)} aria-label="Edit">
                <Pencil className="w-4 h-4" />
              </Button>
              <Button type="button" variant="ghost" size="icon" onClick={() => remove(location)} aria-label="Remove">
                <Trash2 className="w-4 h-4 text-red-600" />
              </Button>
            </div>
          </div>
        ))}

        {editing !== null && (
          <div className="rounded-xl border border-blue-200 dark:border-blue-800 bg-blue-50/40 dark:bg-blue-900/10 p-4 space-y-5">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <Input
                label="Name"
                value={draft.name}
                onChange={set('name')}
                placeholder="Downtown, Airport, Warehouse"
                required
              />
              <Input
                label="Address"
                icon={<MapPin className="w-4 h-4" />}
                value={draft.address}
                onChange={set('address')}
                placeholder="Shown to staff on the clock page"
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              <Input label="Latitude" type="number" value={draft.lat} onChange={set('lat')} placeholder="41.311081" />
              <Input label="Longitude" type="number" value={draft.lng} onChange={set('lng')} placeholder="69.240562" />
              <Input label="Radius (metres)" type="number" value={draft.radiusMeters} onChange={set('radiusMeters')} placeholder="150" />
            </div>

            <p className="text-sm text-gray-500 dark:text-gray-400">
              A radius of 100 to 200m suits most sites. Too tight and normal GPS drift locks people out.
            </p>

            <div className="flex flex-wrap gap-3">
              <Button type="button" variant="outline" onClick={useMyLocation} className="flex items-center gap-2">
                <Crosshair className="w-4 h-4" />
                Use my current location
              </Button>
              <Button type="button" onClick={save} disabled={saving} className="flex items-center gap-2">
                <Save className="w-4 h-4" />
                {saving ? 'Saving...' : editing === 'new' ? 'Add location' : 'Save changes'}
              </Button>
              <Button type="button" variant="ghost" onClick={cancel} className="flex items-center gap-2">
                <X className="w-4 h-4" />
                Cancel
              </Button>
            </div>
          </div>
        )}

        {error && <p className="text-sm text-red-600 dark:text-red-400">{error}</p>}
      </CardContent>
    </Card>
  );
};

export default LocationsPanel;
