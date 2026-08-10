// shared plumbing for the python service. forecastClient and riskClient both go
// through here, same as optimizerClient does for java.

const TIMEOUT_MS = 20000;

function baseUrl() {
  const url = process.env.ANALYTICS_URL;
  if (!url) {
    throw new Error('ANALYTICS_URL is not set, forecasting and risk scoring are off');
  }
  // a trailing slash in the env var would give us //forecast
  return url.replace(/\/$/, '');
}

// only send the header if we have a token. an empty one fails the compare on the
// python side and reads like a wrong secret rather than none set.
function headers() {
  const out = { 'Content-Type': 'application/json' };
  if (process.env.ANALYTICS_TOKEN) {
    out['X-Analytics-Token'] = process.env.ANALYTICS_TOKEN;
  }
  return out;
}

async function request(method, path, body) {
  const controller = new AbortController();
  // training a year of shifts is the slow one, 15s wasn't enough
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);

  try {
    const res = await fetch(`${baseUrl()}${path}`, {
      method,
      headers: headers(),
      body: body === undefined ? undefined : JSON.stringify(body),
      signal: controller.signal
    });

    if (!res.ok) {
      const detail = await res.text().catch(() => '');
      throw new Error(`analytics returned ${res.status} ${detail}`.trim());
    }

    return res.json();
  } finally {
    clearTimeout(timer);
  }
}

// the cron checks this, so a deploy with no python service doesn't schedule a
// nightly job that can only fail
function isEnabled() {
  return Boolean(process.env.ANALYTICS_URL);
}

module.exports = { request, isEnabled };
