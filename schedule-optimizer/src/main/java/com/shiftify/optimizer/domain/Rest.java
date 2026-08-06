package com.shiftify.optimizer.domain;

// time off between two blocks of work. used by both rest rules.
public final class Rest {

    // overlapping isn't a rest problem, it's a double booking and there are hard
    // rules for that. -1 so we don't report it twice.
    public static final long OVERLAP = -1;

    private Rest() {
    }

    public static long gapMinutes(long aStart, long aEnd, long bStart, long bEnd) {
        if (aEnd <= bStart) {
            return bStart - aEnd;
        }
        if (bEnd <= aStart) {
            return aStart - bEnd;
        }
        return OVERLAP;
    }

    // true when they're close enough to break the rule.
    public static boolean tooShort(long gap, int minRestMinutes) {
        return minRestMinutes > 0 && gap != OVERLAP && gap < minRestMinutes;
    }
}
