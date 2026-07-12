import React from 'react';
import { MapPin, ExternalLink } from 'lucide-react';
import { Punch, TimeLog } from './types';

// browsers report a long user agent, we only want the gist of it
function shortDevice(userAgent: string): string {
  if (!userAgent) return 'unknown device';
  if (/iphone|ipad/i.test(userAgent)) return 'iOS';
  if (/android/i.test(userAgent)) return 'Android';
  if (/windows/i.test(userAgent)) return 'Windows';
  if (/mac os/i.test(userAgent)) return 'Mac';
  return 'other';
}

function Row({ label, punch }: { label: string; punch: Punch }) {
  const mapUrl = `https://www.google.com/maps?q=${punch.lat},${punch.lng}`;

  return (
    <div className="space-y-0.5">
      <p className="font-medium text-gray-900 dark:text-white flex items-center gap-1.5">
        <MapPin className="w-3.5 h-3.5" />
        {label}
        <a
          href={mapUrl}
          target="_blank"
          rel="noreferrer"
          className="text-blue-600 dark:text-blue-400 hover:underline inline-flex items-center gap-0.5 font-normal"
        >
          {punch.lat.toFixed(5)}, {punch.lng.toFixed(5)}
          <ExternalLink className="w-3 h-3" />
        </a>
      </p>
      <p className="text-gray-500 dark:text-gray-400 pl-5">
        {punch.distanceMeters}m from site
        {punch.accuracy != null && ` · accurate to ${punch.accuracy}m`}
        {' · '}IP {punch.ip || 'unknown'} · {shortDevice(punch.device)}
      </p>
    </div>
  );
}

// the location record for one entry. read only, nobody can edit it after the fact.
function PunchDetails({ log }: { log: TimeLog }) {
  if (!log.clockInLocation) {
    return (
      <p className="text-xs text-gray-500 dark:text-gray-400">
        Entered by hand, no location on this one.
      </p>
    );
  }

  return (
    <div className="text-xs space-y-2">
      <Row label="Clocked in at" punch={log.clockInLocation} />
      {log.clockOutLocation && <Row label="Clocked out at" punch={log.clockOutLocation} />}
    </div>
  );
}

export default PunchDetails;
