import React, { useState } from 'react';
import { MapPin, Crosshair, Save, Check } from 'lucide-react';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '../shared/ui/Card';
import { Input } from '../shared/ui/Input';
import { Button } from '../shared/ui/Button';
import { apiPut } from '../../../utils/api';
import { getCurrentCoords } from '../../../utils/geolocation';
import { JobSite } from './types';

interface Props {
  companyId: string;
  jobSite?: JobSite | null;
}

const DEFAULT_RADIUS = '150';

// where staff clock in and out. with no pin, nobody can start a shift for this
// company, so it's worth setting.
const JobSitePanel: React.FC<Props> = ({ companyId, jobSite }) => {
  // kept as strings because they're text inputs, the server parses them
  const [site, setSite] = useState({
    address: jobSite?.address || '',
    lat: jobSite?.lat != null ? String(jobSite.lat) : '',
    lng: jobSite?.lng != null ? String(jobSite.lng) : '',
    radiusMeters: String(jobSite?.radiusMeters || DEFAULT_RADIUS)
  });
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState('');

  const set = (field: keyof typeof site) => (e: React.ChangeEvent<HTMLInputElement>) => {
    setSite(prev => ({ ...prev, [field]: e.target.value }));
    setSaved(false);
  };

  // easiest way to pin a site: stand at it and press this
  const useMyLocation = async () => {
    setError('');
    try {
      const coords = await getCurrentCoords();
      setSite(prev => ({
        ...prev,
        lat: coords.lat.toFixed(6),
        lng: coords.lng.toFixed(6)
      }));
      setSaved(false);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not read your location');
    }
  };

  const save = async () => {
    setError('');
    setSaving(true);
    try {
      await apiPut(`/companyshow/${companyId}/job-site`, site);
      setSaved(true);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not save the job site');
    } finally {
      setSaving(false);
    }
  };

  return (
    <Card className="mt-6">
      <CardHeader>
        <div className="flex items-center gap-3">
          <div className="p-3 bg-green-50 dark:bg-green-900/20 rounded-xl">
            <MapPin className="w-6 h-6 text-green-600 dark:text-green-400" />
          </div>
          <div>
            <CardTitle className="text-xl font-semibold">Job Site</CardTitle>
            <CardDescription>
              Staff have to be inside this radius to clock in or out
            </CardDescription>
          </div>
        </div>
      </CardHeader>

      <CardContent className="space-y-6 p-6">
        <Input
          label="Address"
          icon={<MapPin className="w-4 h-4" />}
          value={site.address}
          onChange={set('address')}
          placeholder="Shown to staff on the clock page"
        />

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <Input
            label="Latitude"
            type="number"
            value={site.lat}
            onChange={set('lat')}
            placeholder="41.311081"
          />
          <Input
            label="Longitude"
            type="number"
            value={site.lng}
            onChange={set('lng')}
            placeholder="69.240562"
          />
          <Input
            label="Radius (metres)"
            type="number"
            value={site.radiusMeters}
            onChange={set('radiusMeters')}
            placeholder="150"
          />
        </div>

        <p className="text-sm text-gray-500 dark:text-gray-400">
          A radius of 100 to 200m suits most sites. Too tight and normal GPS drift
          locks people out.
        </p>

        {error && <p className="text-sm text-red-600 dark:text-red-400">{error}</p>}

        <div className="flex flex-wrap gap-3">
          <Button type="button" variant="outline" onClick={useMyLocation} className="flex items-center gap-2">
            <Crosshair className="w-4 h-4" />
            Use my current location
          </Button>
          <Button type="button" onClick={save} disabled={saving} className="flex items-center gap-2">
            {saved ? <Check className="w-4 h-4" /> : <Save className="w-4 h-4" />}
            {saving ? 'Saving...' : saved ? 'Saved' : 'Save job site'}
          </Button>
        </div>
      </CardContent>
    </Card>
  );
};

export default JobSitePanel;
