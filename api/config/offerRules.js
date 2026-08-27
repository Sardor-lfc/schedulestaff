const DEFAULT_OFFER_RULES = {
  enabled: true,
  firstTierSize: 3,
  tierSize: 5,
  tierMinutes: 20,
  maxTiers: 4,
  autoAssign: false
};

function resolveOfferRules(settings) {
  const rules = { ...DEFAULT_OFFER_RULES };
  if (!settings || !settings.offers) return rules;

  let saved = settings.offers;
  if (saved.toObject) saved = saved.toObject();

  for (const key of Object.keys(DEFAULT_OFFER_RULES)) {
    if (saved[key] !== undefined && saved[key] !== null) {
      rules[key] = saved[key];
    }
  }

  return rules;
}

module.exports = { DEFAULT_OFFER_RULES, resolveOfferRules };
