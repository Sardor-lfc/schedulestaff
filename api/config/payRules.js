// the rules payroll runs on. defaults are the usual US setup: 8h day, 40h week,
// 1.5x overtime. a user's overrides live in dashboard settings and resolvePayRules
// merges the two.

const DEFAULT_PAY_RULES = {
  dailyOvertimeAfter: 8,    // hours in one day before 1.5x kicks in. 0 turns it off.
  dailyDoubleAfter: 12,     // hours in one day before 2x. 0 turns it off.
  weeklyOvertimeAfter: 40,  // hours in one week before 1.5x. 0 turns it off.
  seventhDayRule: false,    // 7 days straight: day 7 is 1.5x, and 2x past 8h

  overtimeMultiplier: 1.5,
  doubleMultiplier: 2,

  // flat dollars per hour on top of the normal rate. 0 means no premium.
  nightPremiumPerHour: 0,
  nightStartHour: 22,       // 22:00 to 06:00 counts as night
  nightEndHour: 6,
  weekendPremiumPerHour: 0,

  // shifts longer than this get a break deducted whether or not the person
  // logged one. set requiredAfterHours to 0 to only count breaks people log.
  breakRequiredAfterHours: 6,
  breakMinutes: 30,

  // shortest gap between two shifts. only the optimizer reads it, as a hard rule.
  // 0 is off and that's the default, so no existing schedule stops solving.
  minRestHours: 0
};

function resolvePayRules(settings) {
  const rules = { ...DEFAULT_PAY_RULES };
  if (!settings || !settings.payroll) return rules;

  // it's a mongoose subdoc, so flatten it before we read keys off it
  let saved = settings.payroll;
  if (saved.toObject) saved = saved.toObject();

  for (const key of Object.keys(DEFAULT_PAY_RULES)) {
    if (saved[key] !== undefined && saved[key] !== null) {
      rules[key] = saved[key];
    }
  }

  return rules;
}

module.exports = { DEFAULT_PAY_RULES, resolvePayRules };
