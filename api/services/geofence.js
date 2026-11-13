// distance checks for the time clock. the browser tells us where the person is,
// we check that against the job site before accepting the punch.

const CompanyModel = require('../models/company');
const { clientIp, clientDevice } = require('../utils/requestInfo');

// fallback for a company that has a pin but no radius
const DEFAULT_RADIUS_METERS = 150;

// a reading vaguer than this is a wifi guess, not a GPS fix, so we don't trust it
const MAX_ACCURACY_METERS = 200;

// how far you can drift from your clock-in spot and still clock out. covers
// walking around the site, not driving home.
const MAX_CLOCK_OUT_DRIFT_METERS = 200;

const EARTH_RADIUS_METERS = 6371000;

function toRadians(degrees) {
  return (degrees * Math.PI) / 180;
}

// straight line distance between two lat/lng points, in metres (haversine)
function distanceMeters(from, to) {
  const dLat = toRadians(to.lat - from.lat);
  const dLng = toRadians(to.lng - from.lng);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRadians(from.lat)) * Math.cos(toRadians(to.lat)) * Math.sin(dLng / 2) ** 2;
  return Math.round(EARTH_RADIUS_METERS * 2 * Math.asin(Math.sqrt(a)));
}

// returns an error message if the coords are unusable, null if they're fine
function validateCoords(coords) {
  if (!coords || typeof coords.lat !== 'number' || typeof coords.lng !== 'number') {
    return 'We could not read your location. Allow location access and try again.';
  }
  if (Math.abs(coords.lat) > 90 || Math.abs(coords.lng) > 180) {
    return 'Your location reading looks wrong. Try again.';
  }
  if (typeof coords.accuracy === 'number' && coords.accuracy > MAX_ACCURACY_METERS) {
    return `Your location is only accurate to ${Math.round(coords.accuracy)}m. Move outside or turn on GPS and try again.`;
  }
  return null;
}

function escapeRegex(text) {
  return text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

// shifts store the company as a plain name, so that's what we look it up by.
async function findJobSite(userId, companyName, locationId = null) {
  if (!companyName) return null;

  const company = await CompanyModel.findOne({
    userId,
    companyName: new RegExp(`^${escapeRegex(companyName)}$`, 'i')
  }).lean();

  return pickSite(company, locationId);
}

function pickSite(company, locationId = null) {
  if (!company) return null;

  const locations = company.locations || [];
  const wanted = locationId ? locations.find((loc) => String(loc._id) === String(locationId)) : null;
  const location = wanted || locations[0];

  if (location) {
    return {
      companyName: company.companyName,
      locationId: location._id,
      locationName: location.name,
      address: location.address || '',
      lat: location.lat,
      lng: location.lng,
      radiusMeters: location.radiusMeters || DEFAULT_RADIUS_METERS
    };
  }

  // a company set up before locations existed still has its single pin
  const site = company.jobSite;
  if (!site || site.lat == null || site.lng == null) return null;

  return {
    companyName: company.companyName,
    locationId: null,
    locationName: '',
    address: site.address || '',
    lat: site.lat,
    lng: site.lng,
    radiusMeters: site.radiusMeters || DEFAULT_RADIUS_METERS
  };
}

// one lookup for a day's worth of shifts. the map is keyed by siteKey(shift).
function siteKey(shift) {
  return `${String(shift.company || '').toLowerCase()}|${shift.locationId || ''}`;
}

async function findJobSites(userId, shifts) {
  const sites = new Map();
  const names = [...new Set((shifts || []).map((s) => s.company).filter(Boolean))];
  if (names.length === 0) return sites;

  const companies = await CompanyModel.find({
    userId,
    companyName: { $in: names.map((n) => new RegExp(`^${escapeRegex(n)}$`, 'i')) }
  }).lean();

  for (const shift of shifts) {
    const key = siteKey(shift);
    if (sites.has(key)) continue;

    const match = companies.find(
      (c) => String(c.companyName).toLowerCase() === String(shift.company).toLowerCase()
    );
    sites.set(key, pickSite(match, shift.locationId));
  }

  return sites;
}

// what we store about one punch. written once, never edited after.
function buildPunch(req, coords, distance) {
  return {
    lat: coords.lat,
    lng: coords.lng,
    accuracy: typeof coords.accuracy === 'number' ? Math.round(coords.accuracy) : null,
    distanceMeters: distance,
    ip: clientIp(req),
    device: clientDevice(req),
    capturedAt: new Date()
  };
}

module.exports = {
  MAX_CLOCK_OUT_DRIFT_METERS,
  distanceMeters,
  validateCoords,
  pickSite,
  siteKey,
  findJobSite,
  findJobSites,
  buildPunch
};
